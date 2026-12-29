import { useState } from "react"
import { Link } from "react-router-dom"
import { Calculator, FileText, RefreshCw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/card"
import { EmptyState } from "@/components/common/EmptyState"
import { GrossMarginPreviewCard } from "@/features/discounts/components/GrossMarginPreviewCard"
import { useConfirmedPurchaseInvoices } from "@/features/discounts/hooks/useDiscounts"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/select"

function formatDate(value: string | null) {
  if (!value) return "Date unavailable"
  const date = new Date(`${value}T00:00:00`)
  return Number.isNaN(date.getTime())
    ? "Date unavailable"
    : date.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })
}

export function MarginCalculatorWidget() {
  const [selectedInvoiceId, setSelectedInvoiceId] = useState("")
  const invoicesQuery = useConfirmedPurchaseInvoices()
  const invoices = invoicesQuery.data?.pages.flatMap((page) => page) ?? []
  const selectedInvoice = invoices.find((invoice) => invoice.id === selectedInvoiceId)

  return (
    <Card className="border border-slate-200 shadow-none">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calculator aria-hidden="true" className="size-4 text-primary" />
          Margin calculator
        </CardTitle>
        <CardDescription>
          Preview the backend sale pricing for a confirmed purchase invoice. This does not save a discount rule.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        {invoicesQuery.isLoading ? (
          <div className="space-y-3" aria-label="Loading confirmed purchase invoices">
            <div className="h-8 animate-pulse rounded-md bg-slate-100" />
            <div className="h-24 animate-pulse rounded-md bg-slate-100" />
          </div>
        ) : invoicesQuery.isError && invoices.length === 0 ? (
          <EmptyState
            action={
              <Button onClick={() => void invoicesQuery.refetch()} variant="outline">
                <RefreshCw aria-hidden="true" />
                Retry
              </Button>
            }
            description="Confirmed purchase invoices could not be loaded. Check your connection and retry."
            icon={FileText}
            title="Unable to load invoices"
          />
        ) : invoices.length === 0 ? (
          <EmptyState
            action={
              <Button render={<Link to="/invoices/upload" />} variant="outline">
                Upload invoice PDF
              </Button>
            }
            description="Confirm a purchase invoice with line items before previewing distributor pricing."
            icon={FileText}
            title="No confirmed purchase invoices"
          />
        ) : (
          <>
            <div className="max-w-xl space-y-2">
              <label className="text-sm font-medium" htmlFor="margin-purchase-invoice">
                Confirmed purchase invoice
              </label>
              <Select
                onValueChange={(value) => setSelectedInvoiceId(value ?? "")}
                value={selectedInvoiceId}
              >
                <SelectTrigger className="w-full" id="margin-purchase-invoice">
                  <SelectValue placeholder="Select a purchase invoice" />
                </SelectTrigger>
                <SelectContent>
                  {invoices.map((invoice) => (
                    <SelectItem key={invoice.id} value={invoice.id}>
                      {invoice.invoice_number} · {formatDate(invoice.invoice_date)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {invoicesQuery.hasNextPage && (
                <Button
                  disabled={invoicesQuery.isFetchingNextPage}
                  onClick={() => void invoicesQuery.fetchNextPage()}
                  size="sm"
                  type="button"
                  variant="outline"
                >
                  {invoicesQuery.isFetchingNextPage ? "Loading..." : "Load more invoices"}
                </Button>
              )}
            </div>

            {invoicesQuery.isFetchNextPageError && (
              <p className="text-sm text-destructive" role="alert">
                More invoices could not be loaded. Retry the page below.
                <Button
                  className="ml-2"
                  onClick={() => void invoicesQuery.fetchNextPage()}
                  size="sm"
                  variant="outline"
                >
                  Retry
                </Button>
              </p>
            )}

            {selectedInvoice ? (
              <GrossMarginPreviewCard
                hasItems={selectedInvoice.items.length > 0}
                purchaseInvoiceId={selectedInvoice.id}
              />
            ) : (
              <p className="text-sm text-muted-foreground">
                Select an invoice to enter a sale discount and view the calculated gross margin.
              </p>
            )}
          </>
        )}
      </CardContent>
    </Card>
  )
}
