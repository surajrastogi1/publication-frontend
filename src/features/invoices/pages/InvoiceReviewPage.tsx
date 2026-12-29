import { useEffect, useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { ArrowLeft, FileText } from "lucide-react"
import { useNavigate, useParams } from "react-router-dom"
import { Badge } from "@/components/badge"
import { Button } from "@/components/ui/button"
import { CardSkeleton } from "@/components/common/LoadingSkeleton"
import { EmptyState } from "@/components/common/EmptyState"
import { PageHeader } from "@/components/common/PageHeader"
import { StatusBadge } from "@/components/common/StatusBadge"
import { ConfirmDialog } from "@/components/common/ConfirmDialog"
import { InvoiceReviewForm } from "@/features/invoices/components/InvoiceReviewForm"
import { PdfViewerPane } from "@/features/invoices/components/PdfViewerPane"
import {
  invoiceReviewSchema,
  toInvoiceReviewValues,
  type InvoiceReviewFormValues,
} from "@/features/invoices/schemas/invoice-review.schema"
import { useInvoiceById } from "@/features/invoices/hooks/useInvoiceReview"

type ReviewPane = "pdf" | "data"

export function InvoiceReviewPage() {
  const { invoiceId = "" } = useParams<{ invoiceId: string }>()
  const navigate = useNavigate()
  const invoiceQuery = useInvoiceById(invoiceId)
  const [activePane, setActivePane] = useState<ReviewPane>("data")
  const [discardDialogOpen, setDiscardDialogOpen] = useState(false)
  const form = useForm<InvoiceReviewFormValues>({
    resolver: zodResolver(invoiceReviewSchema),
    defaultValues: {
      invoice_number: "",
      invoice_date: "",
      tax_amount: "0.00",
      notes: "",
      items: [],
    },
  })
  const { isDirty } = form.formState
  const reset = form.reset

  useEffect(() => {
    if (invoiceQuery.data && !isDirty) {
      reset(toInvoiceReviewValues(invoiceQuery.data))
    }
  }, [invoiceQuery.data, isDirty, reset])

  useEffect(() => {
    if (!isDirty) return
    const warnBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault()
      event.returnValue = ""
    }
    window.addEventListener("beforeunload", warnBeforeUnload)
    return () => window.removeEventListener("beforeunload", warnBeforeUnload)
  }, [isDirty])

  const handleBack = () => {
    if (isDirty) {
      setDiscardDialogOpen(true)
    } else {
      navigate("/invoices/upload")
    }
  }

  const invoice = invoiceQuery.data
  const headerActions = (
    <>
      {invoice && <StatusBadge status={invoice.extraction_status} />}
      {isDirty && (
        <Badge className="border-amber-200 bg-amber-50 text-amber-800" variant="outline">
          Unsaved changes
        </Badge>
      )}
      <Button onClick={handleBack} size="sm" type="button" variant="outline">
        <ArrowLeft aria-hidden="true" />
        Back
      </Button>
    </>
  )

  return (
    <section className="space-y-4">
      <PageHeader
        actions={headerActions}
        description="Compare the original publication invoice with extracted fields before saving or confirming."
        title={invoice ? `Invoice ${invoice.invoice_number}` : "Invoice review"}
      />

      {isDirty && (
        <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900" role="status">
          You have unsaved changes. Save the review before leaving this page.
        </p>
      )}

      {invoiceQuery.isLoading ? (
        <CardSkeleton />
      ) : !invoice ? (
        <EmptyState
          action={
            <div className="flex flex-wrap justify-center gap-2">
              <Button onClick={() => void invoiceQuery.refetch()} variant="outline">
                Retry
              </Button>
              <Button onClick={() => navigate("/invoices/upload")} variant="outline">
                <ArrowLeft aria-hidden="true" />
                Back to uploads
              </Button>
            </div>
          }
          description="The invoice could not be loaded. Check your connection and try again."
          icon={FileText}
          title="Unable to load invoice"
        />
      ) : (
        <>
          <div className="grid grid-cols-2 gap-2 lg:hidden">
            <Button
              aria-pressed={activePane === "pdf"}
              onClick={() => setActivePane("pdf")}
              type="button"
              variant={activePane === "pdf" ? "default" : "outline"}
            >
              PDF preview
            </Button>
            <Button
              aria-pressed={activePane === "data"}
              onClick={() => setActivePane("data")}
              type="button"
              variant={activePane === "data" ? "default" : "outline"}
            >
              Extracted data
            </Button>
          </div>

          <div className="grid items-start gap-4 lg:grid-cols-2">
            <section className={activePane === "pdf" ? "block" : "hidden lg:block"}>
              <PdfViewerPane
                documentId={invoice.document_id}
                key={invoice.document_id ?? "no-source-pdf"}
              />
            </section>
            <section className={`lg:max-h-[calc(100svh-12rem)] lg:overflow-y-auto lg:pr-2 ${
              activePane === "data" ? "block" : "hidden lg:block"
            }`}>
              <InvoiceReviewForm form={form} invoice={invoice} />
            </section>
          </div>
        </>
      )}

      <ConfirmDialog
        confirmLabel="Leave without saving"
        description="Your unsaved invoice corrections will be lost if you leave this page."
        onConfirm={() => navigate("/invoices/upload")}
        onOpenChange={setDiscardDialogOpen}
        open={discardDialogOpen}
        title="Discard unsaved changes?"
        variant="destructive"
      />
    </section>
  )
}
