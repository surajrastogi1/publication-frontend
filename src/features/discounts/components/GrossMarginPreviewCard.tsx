import { useEffect, useMemo, useState } from "react"
import { AlertTriangle, LoaderCircle, RefreshCw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/card"
import { EmptyState } from "@/components/common/EmptyState"
import { Input } from "@/components/input"
import { Skeleton } from "@/components/skeleton"
import { usePricingPreview } from "@/features/discounts/hooks/useDiscounts"
import {
  discountPreviewSchema,
  toDiscountCalculationRequest,
} from "@/features/discounts/schemas/discount.schema"
import {
  formatPercentBasisPoints,
  getMarginBreakdown,
} from "@/features/discounts/utils/margin-format"
import { formatCentsAsInr } from "@/features/invoices/utils/invoice-totals"
import type {
  DecimalValue,
  ItemDiscountOverride,
} from "@/features/discounts/types/discount.types"

interface GrossMarginPreviewCardProps {
  purchaseInvoiceId: string | null
  hasItems: boolean
  appliedDiscountPercent?: string
  taxAmount?: string
  itemOverrides?: ItemDiscountOverride[]
  onAppliedDiscountPercentChange?: (value: string) => void
  onTaxAmountChange?: (value: string) => void
}

const LOW_MARGIN_THRESHOLD_BASIS_POINTS = 100n

function formatPercent(value: DecimalValue) {
  const text = String(value)
  const match = /^(\d+)(?:\.(\d{1,2}))?$/.exec(text)
  return match
    ? `${match[1]}.${(match[2] ?? "").padEnd(2, "0")}%`
    : `${text}%`
}

export function GrossMarginPreviewCard({
  purchaseInvoiceId,
  hasItems,
  appliedDiscountPercent,
  taxAmount: controlledTaxAmount,
  itemOverrides = [],
  onAppliedDiscountPercentChange,
  onTaxAmountChange,
}: GrossMarginPreviewCardProps) {
  const [internalDiscountPercent, setInternalDiscountPercent] = useState("0")
  const [internalTaxAmount, setInternalTaxAmount] = useState("0")
  const discountPercent = appliedDiscountPercent ?? internalDiscountPercent
  const taxAmount = controlledTaxAmount ?? internalTaxAmount
  const itemOverridesKey = JSON.stringify(itemOverrides)
  const [debouncedValues, setDebouncedValues] = useState({
    discountPercent: "0",
    taxAmount: "0",
    itemOverrides: "[]",
  })

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedValues({
        discountPercent,
        taxAmount,
        itemOverrides: itemOverridesKey,
      })
    }, 300)
    return () => window.clearTimeout(timer)
  }, [discountPercent, itemOverridesKey, taxAmount])

  const currentValues = useMemo(() => {
    if (!purchaseInvoiceId) return null
    const parsed = discountPreviewSchema.safeParse({
      purchase_invoice_id: purchaseInvoiceId,
      applied_discount_percent: discountPercent,
      tax_amount: taxAmount,
      item_overrides: itemOverrides,
    })
    return parsed.success ? parsed.data : null
  }, [discountPercent, itemOverrides, purchaseInvoiceId, taxAmount])

  const debouncedRequest = useMemo(() => {
    if (!purchaseInvoiceId || !hasItems) return null
    const parsed = discountPreviewSchema.safeParse({
      purchase_invoice_id: purchaseInvoiceId,
      applied_discount_percent: debouncedValues.discountPercent,
      tax_amount: debouncedValues.taxAmount,
      item_overrides: JSON.parse(debouncedValues.itemOverrides),
    })
    return parsed.success ? toDiscountCalculationRequest(parsed.data) : null
  }, [debouncedValues, hasItems, purchaseInvoiceId])

  const previewQuery = usePricingPreview(debouncedRequest)
  const isDebouncing = discountPercent !== debouncedValues.discountPercent
    || taxAmount !== debouncedValues.taxAmount
    || itemOverridesKey !== debouncedValues.itemOverrides
  const discountError = discountPreviewSchema.shape.applied_discount_percent
    .safeParse(discountPercent)
  const taxError = discountPreviewSchema.shape.tax_amount.safeParse(taxAmount)
  const breakdown = previewQuery.data ? getMarginBreakdown(previewQuery.data) : null
  const marginState = breakdown
    ? breakdown.grossMarginCents < 0n
      ? "negative"
      : breakdown.marginPercentBps === null
        || breakdown.marginPercentBps <= LOW_MARGIN_THRESHOLD_BASIS_POINTS
        ? "thin"
        : "positive"
    : null

  return (
    <Card className="border border-slate-200 shadow-none">
      <CardHeader>
        <CardTitle>Gross margin preview</CardTitle>
        <CardDescription>
          The backend applies this rate uniformly unless an item override is entered. This preview does not save or assign a discount rule.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label className="text-sm font-medium" htmlFor="margin-sale-discount">
              Sale / distributor discount (%)
            </label>
            <Input
              aria-invalid={!discountError.success}
              disabled={!purchaseInvoiceId || !hasItems}
              id="margin-sale-discount"
              max="100"
              min="0"
              onChange={(event) => {
                const value = event.target.value
                if (onAppliedDiscountPercentChange) {
                  onAppliedDiscountPercentChange(value)
                } else {
                  setInternalDiscountPercent(value)
                }
              }}
              step="0.01"
              type="number"
              value={discountPercent}
            />
            {!discountError.success && (
              <p className="text-sm text-destructive" role="alert">
                {discountError.error.issues[0]?.message}
              </p>
            )}
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-medium" htmlFor="margin-tax-amount">
              Sale tax / GST (₹)
            </label>
            <Input
              aria-invalid={!taxError.success}
              disabled={!purchaseInvoiceId || !hasItems}
              id="margin-tax-amount"
              min="0"
              onChange={(event) => {
                const value = event.target.value
                if (onTaxAmountChange) {
                  onTaxAmountChange(value)
                } else {
                  setInternalTaxAmount(value)
                }
              }}
              step="0.01"
              type="number"
              value={taxAmount}
            />
            {!taxError.success && (
              <p className="text-sm text-destructive" role="alert">
                {taxError.error.issues[0]?.message}
              </p>
            )}
          </div>
        </div>

        {!purchaseInvoiceId ? (
          <EmptyState
            description="Select a confirmed purchase invoice to calculate distributor pricing."
            title="Choose an invoice"
          />
        ) : !hasItems ? (
          <EmptyState
            description="This purchase invoice has no line items to price."
            title="No invoice items"
          />
        ) : !currentValues ? (
          <p className="text-sm text-muted-foreground" role="status">
            Enter a valid discount percentage and tax amount to calculate the preview.
          </p>
        ) : isDebouncing || previewQuery.isLoading ? (
          <div aria-live="polite" className="space-y-3">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
              Calculating pricing preview...
            </div>
            <Skeleton className="h-24 w-full" />
          </div>
        ) : previewQuery.isError ? (
          <EmptyState
            action={
              <Button onClick={() => void previewQuery.refetch()} variant="outline">
                <RefreshCw aria-hidden="true" />
                Retry preview
              </Button>
            }
            description="The backend could not calculate this pricing preview. Check the invoice and try again."
            icon={AlertTriangle}
            title="Unable to calculate margin"
          />
        ) : !previewQuery.data || !breakdown ? (
          <EmptyState
            description="The pricing response could not be represented as valid monetary values."
            icon={AlertTriangle}
            title="Unable to display preview"
          />
        ) : (
          <div className="space-y-3">
            <dl className="grid gap-x-6 gap-y-3 rounded-lg bg-slate-50 p-4 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-muted-foreground">Gross MRP / list total</dt>
                <dd className="mt-0.5 font-medium tabular-nums">
                  {formatCentsAsInr(breakdown.grossMrpCents)}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">
                  Effective purchase discount
                  {formatPercentBasisPoints(breakdown.effectivePurchaseDiscountBps) !== "—"
                    ? ` (${formatPercentBasisPoints(breakdown.effectivePurchaseDiscountBps)})`
                    : ""}
                </dt>
                <dd className="mt-0.5 font-medium tabular-nums">
                  {formatCentsAsInr(breakdown.purchaseTotalCents)}
                  <span className="ml-1 text-xs font-normal text-muted-foreground">net purchase cost</span>
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">
                  Sale / distributor discount ({formatPercent(previewQuery.data.applied_discount_percent)})
                </dt>
                <dd className="mt-0.5 font-medium tabular-nums">
                  {formatCentsAsInr(breakdown.saleValueCents)}
                  <span className="ml-1 text-xs font-normal text-muted-foreground">net sale value</span>
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Sale tax / GST</dt>
                <dd className="mt-0.5 font-medium tabular-nums">
                  {formatCentsAsInr(breakdown.saleTaxCents)}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Sale total including tax</dt>
                <dd className="mt-0.5 font-medium tabular-nums">
                  {formatCentsAsInr(breakdown.saleTotalCents)}
                </dd>
              </div>
              <div className={`rounded-md border p-3 sm:col-span-2 ${
                marginState === "negative"
                  ? "border-red-200 bg-red-50 text-red-800"
                  : marginState === "thin"
                    ? "border-amber-200 bg-amber-50 text-amber-900"
                    : "border-emerald-200 bg-emerald-50 text-emerald-800"
              }`}>
                <dt className="text-xs font-medium uppercase tracking-wide">
                  {marginState === "negative"
                    ? "Negative gross margin"
                    : marginState === "thin"
                      ? "Near break-even gross margin"
                      : "Estimated gross margin"}
                </dt>
                <dd className="mt-1 text-lg font-semibold tabular-nums">
                  {formatCentsAsInr(breakdown.grossMarginCents)}
                  <span className="ml-2 text-sm font-medium">
                    {formatPercentBasisPoints(breakdown.marginPercentBps)}
                  </span>
                </dd>
                <p className="mt-1 text-xs">
                  Margin percentage is gross margin divided by net sale value; tax is excluded.
                  {" "}Amber indicates a margin at or below 1% of net sale value.
                </p>
              </div>
            </dl>
            <p className="text-xs text-muted-foreground">
              Backend response includes the amounts; effective purchase discount and margin percentage are derived for display.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
