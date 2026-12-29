import { useState } from "react"
import axios from "axios"
import { AlertTriangle, Save } from "lucide-react"
import type { UseFormReturn } from "react-hook-form"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/card"
import { ConfirmDialog } from "@/components/common/ConfirmDialog"
import { Input } from "@/components/input"
import { StatusBadge } from "@/components/common/StatusBadge"
import { GrossMarginPreviewCard } from "@/features/discounts/components/GrossMarginPreviewCard"
import { useConfirmInvoice, useUpdateExtractedInvoice } from "@/features/invoices/hooks/useInvoiceReview"
import { ExtractedLineItemsEditor } from "@/features/invoices/components/ExtractedLineItemsEditor"
import { InvoiceTotalsSummary } from "@/features/invoices/components/InvoiceTotalsSummary"
import {
  toInvoiceConfirmPayload,
  toInvoiceReviewPayload,
  toInvoiceReviewValues,
  type InvoiceReviewFormValues,
} from "@/features/invoices/schemas/invoice-review.schema"
import type { PurchaseInvoice } from "@/features/invoices/types/invoice.types"
import { usePublication } from "@/features/publications/hooks/usePublications"

interface InvoiceReviewFormProps {
  invoice: PurchaseInvoice
  form: UseFormReturn<InvoiceReviewFormValues>
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null
}

type ReviewItemField = "book_name" | "isbn" | "quantity" | "mrp" | "discount_percent"

function isReviewItemField(value: unknown): value is ReviewItemField {
  return value === "book_name"
    || value === "isbn"
    || value === "quantity"
    || value === "mrp"
    || value === "discount_percent"
}

function applyServerValidationErrors(
  error: unknown,
  form: UseFormReturn<InvoiceReviewFormValues>
) {
  if (!axios.isAxiosError(error) || !isRecord(error.response?.data)) return
  const detail = error.response.data.detail
  if (!Array.isArray(detail)) return

  for (const issue of detail) {
    if (!isRecord(issue) || !Array.isArray(issue.loc) || typeof issue.msg !== "string") continue
    const field: unknown = issue.loc.at(-1)
    if (
      field === "invoice_number"
      || field === "invoice_date"
      || field === "tax_amount"
      || field === "notes"
    ) {
      form.setError(field, { type: "server", message: issue.msg })
      continue
    }

    const itemsIndex = issue.loc.indexOf("items")
    const itemIndex: unknown = issue.loc[itemsIndex + 1]
    if (
      itemsIndex >= 0
      && typeof itemIndex === "number"
      && Number.isInteger(itemIndex)
      && itemIndex >= 0
      && isReviewItemField(field)
    ) {
      form.setError(`items.${itemIndex}.${field}`, {
        type: "server",
        message: issue.msg,
      })
    }
  }
}

export function InvoiceReviewForm({ invoice, form }: InvoiceReviewFormProps) {
  const [confirmOpen, setConfirmOpen] = useState(false)
  const updateMutation = useUpdateExtractedInvoice()
  const confirmMutation = useConfirmInvoice()
  const publicationQuery = usePublication(invoice.publication_id)
  const items = form.watch("items")
  const taxAmount = form.watch("tax_amount")
  const isConfirmed = invoice.extraction_status === "confirmed"
  const isSaving = updateMutation.isPending
  const isConfirming = confirmMutation.isPending
  const isBusy = isSaving || isConfirming

  const saveReview = form.handleSubmit((values) => {
    updateMutation.mutate({
      invoiceId: invoice.id,
      payload: toInvoiceReviewPayload(values, false, invoice),
    }, {
      onSuccess: (savedInvoice) => form.reset(toInvoiceReviewValues(savedInvoice)),
      onError: (error) => applyServerValidationErrors(error, form),
    })
  })

  const requestConfirmation = async () => {
    if (await form.trigger()) setConfirmOpen(true)
  }

  const confirmReview = () => {
    void form.handleSubmit((values) => {
      confirmMutation.mutate({
        invoiceId: invoice.id,
        payload: toInvoiceConfirmPayload(values, invoice),
      }, {
        onSuccess: (savedInvoice) => form.reset(toInvoiceReviewValues(savedInvoice)),
        onError: (error) => applyServerValidationErrors(error, form),
      })
    })()
    setConfirmOpen(false)
  }

  return (
    <>
      {isConfirmed && (
        <div className="mb-4 flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-900" role="status">
          <StatusBadge status="confirmed" />
          <p>This invoice is confirmed and read-only. The backend prevents further edits.</p>
        </div>
      )}
      {invoice.extraction_status === "failed" && !isConfirmed && (
        <div className="mb-4 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-950" role="status">
          <AlertTriangle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          <p>Automatic extraction failed. Check the header and add or correct the invoice line items before saving.</p>
        </div>
      )}

      <form className="space-y-5" noValidate onSubmit={saveReview}>
        <Card className="border border-slate-200 shadow-none">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Invoice details</CardTitle>
            <CardDescription>
              Publication is fixed when created. The backend also cannot clear an existing invoice date or note.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <span className="text-sm font-medium">Publication</span>
              <div className="flex min-h-9 items-center rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm">
                {publicationQuery.isLoading
                  ? "Loading publication..."
                  : publicationQuery.data?.name
                    ?? invoice.extracted_publication_name
                    ?? invoice.publication_id}
              </div>
              {publicationQuery.isError && (
                <p className="text-xs text-amber-700">
                  Publication details are unavailable; the backend invoice remains linked to its saved publication.
                </p>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="text-sm font-medium" htmlFor="review-invoice-number">
                  Invoice number
                </label>
                <Input
                  {...form.register("invoice_number")}
                  aria-invalid={Boolean(form.formState.errors.invoice_number)}
                  disabled={isConfirmed || isBusy}
                  id="review-invoice-number"
                  maxLength={100}
                />
                {form.formState.errors.invoice_number?.message && (
                  <p className="text-sm text-destructive" role="alert">
                    {form.formState.errors.invoice_number.message}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-medium" htmlFor="review-invoice-date">
                  Invoice date
                </label>
                <Input
                  {...form.register("invoice_date")}
                  aria-invalid={Boolean(form.formState.errors.invoice_date)}
                  disabled={isConfirmed || isBusy}
                  id="review-invoice-date"
                  type="date"
                />
                {form.formState.errors.invoice_date?.message && (
                  <p className="text-sm text-destructive" role="alert">
                    {form.formState.errors.invoice_date.message}
                  </p>
                )}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="text-sm font-medium" htmlFor="review-tax-amount">
                  Tax / GST amount (₹)
                </label>
                <Input
                  {...form.register("tax_amount")}
                  aria-invalid={Boolean(form.formState.errors.tax_amount)}
                  disabled={isConfirmed || isBusy}
                  id="review-tax-amount"
                  min="0"
                  step="0.01"
                  type="number"
                />
                {form.formState.errors.tax_amount?.message && (
                  <p className="text-sm text-destructive" role="alert">
                    {form.formState.errors.tax_amount.message}
                  </p>
                )}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium" htmlFor="review-notes">Notes</label>
              <textarea
                {...form.register("notes")}
                className="min-h-20 w-full rounded-lg border border-input bg-transparent px-3 py-2 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50"
                disabled={isConfirmed || isBusy}
                id="review-notes"
              />
            </div>
          </CardContent>
        </Card>

        <ExtractedLineItemsEditor
          control={form.control}
          disabled={isConfirmed || isBusy}
          errors={form.formState.errors}
          register={form.register}
        />

        <InvoiceTotalsSummary items={items ?? []} taxAmount={taxAmount ?? "0"} />

        {!isConfirmed && (
          <Card className="border border-slate-200 shadow-none">
            <CardContent className="flex flex-col gap-3 pt-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-muted-foreground">
                Saving corrections marks this invoice as reviewed. Confirmation is final and locks the invoice.
              </p>
              <div className="flex shrink-0 flex-wrap gap-2">
                <Button disabled={isBusy} type="submit" variant="outline">
                  <Save aria-hidden="true" />
                  {isSaving ? "Saving..." : "Save review"}
                </Button>
                <Button
                  disabled={isBusy}
                  onClick={() => void requestConfirmation()}
                  type="button"
                >
                  {isConfirming ? "Confirming..." : "Confirm invoice"}
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </form>

      <GrossMarginPreviewCard
        hasItems={invoice.items.length > 0}
        purchaseInvoiceId={invoice.id}
      />

      <ConfirmDialog
        confirmLabel="Confirm invoice"
        description="The backend will mark this purchase invoice confirmed and prevent further edits. Check the invoice number, publication, tax, and all line items before continuing."
        isLoading={isConfirming}
        onConfirm={confirmReview}
        onOpenChange={setConfirmOpen}
        open={confirmOpen}
        title="Confirm purchase invoice?"
      />
    </>
  )
}
