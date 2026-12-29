import { FileText, RefreshCw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/card"
import { EmptyState } from "@/components/common/EmptyState"
import { StatusBadge } from "@/components/common/StatusBadge"
import { TableSkeleton } from "@/components/common/LoadingSkeleton"
import { DataTable, type DataTableColumn } from "@/components/tables/DataTable"
import { useRecentInvoiceUploads } from "@/features/invoices/hooks/useInvoiceUpload"
import type { RecentInvoiceUpload } from "@/features/invoices/types/invoice.types"

interface RecentUploadsListProps {
  isExtracting: boolean
  onExtract: (documentId: string) => void
  onReview: (invoiceId: string) => void
}

function formatDate(value: string) {
  const date = new Date(value)
  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
}

export function RecentUploadsList({
  isExtracting,
  onExtract,
  onReview,
}: RecentUploadsListProps) {
  const uploadsQuery = useRecentInvoiceUploads()
  const columns: DataTableColumn<RecentInvoiceUpload>[] = [
    {
      header: "PDF",
      cell: ({ document }) => (
        <span className="flex min-w-40 items-center gap-2 font-medium">
          <FileText aria-hidden="true" className="size-4 shrink-0 text-red-600" />
          <span className="truncate">{document.file_name}</span>
        </span>
      ),
    },
    {
      header: "Uploaded",
      cell: ({ document }) => formatDate(document.created_at),
    },
    {
      header: "Status",
      cell: ({ invoice }) => (
        <StatusBadge status={invoice?.extraction_status ?? "pending"} />
      ),
    },
    {
      header: "",
      className: "text-right",
      cell: ({ document, invoice }) => invoice ? (
        <Button
          onClick={() => onReview(invoice.id)}
          size="sm"
          type="button"
          variant="outline"
        >
          Review
        </Button>
      ) : (
        <Button
          disabled={isExtracting}
          onClick={() => onExtract(document.id)}
          size="sm"
          type="button"
          variant="outline"
        >
          Extract
        </Button>
      ),
    },
  ]

  return (
    <Card className="border border-slate-200 shadow-none">
      <CardHeader>
        <CardTitle>Recent uploads</CardTitle>
        <CardDescription>
          PDFs stored by the backend, with extraction status where an invoice exists.
        </CardDescription>
      </CardHeader>
      <CardContent className="pt-0">
        {uploadsQuery.isLoading ? (
          <TableSkeleton columns={4} rows={3} />
        ) : uploadsQuery.isError ? (
          <EmptyState
            action={
              <Button onClick={() => void uploadsQuery.refetch()} variant="outline">
                <RefreshCw aria-hidden="true" />
                Retry
              </Button>
            }
            description="Recent uploaded PDFs could not be loaded. Check your connection and retry."
            icon={FileText}
            title="Unable to load recent uploads"
          />
        ) : (
          <div className="overflow-x-auto">
            <DataTable
              columns={columns}
              data={uploadsQuery.data ?? []}
              emptyMessage="Uploaded purchase invoice PDFs will appear here."
              getRowId={({ document }) => document.id}
            />
          </div>
        )}
      </CardContent>
    </Card>
  )
}
