import { ArrowLeft, FileCheck2 } from "lucide-react"
import { Link, useParams } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { EmptyState } from "@/components/common/EmptyState"
import { CardSkeleton } from "@/components/common/LoadingSkeleton"
import { PageHeader } from "@/components/common/PageHeader"
import { StatusBadge } from "@/components/common/StatusBadge"
import { usePurchaseInvoice } from "@/features/invoices/hooks/useInvoiceUpload"

export function InvoiceReviewPlaceholderPage() {
  const { invoiceId } = useParams<{ invoiceId: string }>()
  const invoiceQuery = usePurchaseInvoice(invoiceId ?? "")

  return (
    <section className="space-y-6">
      <PageHeader
        description="The backend created this purchase invoice from the uploaded PDF."
        title="Review extracted invoice"
      />
      {invoiceQuery.isLoading ? (
        <CardSkeleton />
      ) : invoiceQuery.isError || !invoiceQuery.data ? (
        <EmptyState
          action={
            <div className="flex flex-wrap justify-center gap-2">
              <Button onClick={() => void invoiceQuery.refetch()} variant="outline">
                Retry
              </Button>
              <Button render={<Link to="/invoices/upload" />} variant="outline">
                <ArrowLeft aria-hidden="true" />
                Back to invoice uploads
              </Button>
            </div>
          }
          description="The invoice could not be loaded. It may have been removed or the connection may be unavailable."
          icon={FileCheck2}
          title="Unable to load invoice"
        />
      ) : (
        <div className="space-y-3">
          <div className="flex justify-center">
            <StatusBadge status={invoiceQuery.data.extraction_status} />
          </div>
          <EmptyState
            action={
              <Button render={<Link to="/invoices/upload" />} variant="outline">
                <ArrowLeft aria-hidden="true" />
                Back to invoice uploads
              </Button>
            }
            description={
              invoiceQuery.data.extraction_status === "failed"
                ? "The invoice record was created, but automatic extraction did not find usable line items. Manual correction and confirmation will be available in Phase 9."
                : "The extracted invoice is available. Editing, correction, and confirmation will be available in Phase 9."
            }
            icon={FileCheck2}
            title="Invoice ready for review"
          />
        </div>
      )}
    </section>
  )
}
