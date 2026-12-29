import { ArrowUpRight } from "lucide-react"
import { Link } from "react-router-dom"
import { Badge } from "@/components/badge"
import { DataTable, type DataTableColumn } from "@/components/tables/DataTable"
import { StatusBadge, type StatusVariant } from "@/components/common/StatusBadge"
import type { RecentInvoice } from "@/features/dashboard/types/dashboard.types"
import { formatINR, formatInvoiceDate } from "@/features/dashboard/utils/dashboard-format"

interface RecentInvoicesTableProps {
  invoices: RecentInvoice[]
  isLoading?: boolean
}

const statusVariants: Record<string, StatusVariant> = {
  confirmed: "confirmed",
  draft: "draft",
  extracted: "extracted",
  failed: "failed",
  overdue: "overdue",
  paid: "paid",
  partial: "partial",
  pending: "pending",
  reviewed: "reviewed",
}

function StatusCell({ status }: { status: string | null }) {
  if (!status) {
    return <span className="text-muted-foreground">—</span>
  }

  const variant = statusVariants[status.toLowerCase()]
  const label = status.replaceAll("_", " ")

  return variant
    ? <StatusBadge status={variant} />
    : <Badge variant="outline" className="capitalize">{label}</Badge>
}

const columns: DataTableColumn<RecentInvoice>[] = [
  {
    header: "Invoice",
    cell: (invoice) => <span className="font-medium text-foreground">{invoice.invoiceNumber}</span>,
  },
  {
    header: "Type",
    cell: (invoice) => (
      <span className="capitalize text-muted-foreground">{invoice.type}</span>
    ),
  },
  {
    header: "Date",
    cell: (invoice) => formatInvoiceDate(invoice.invoiceDate),
  },
  {
    header: "Amount",
    className: "text-right",
    cell: (invoice) => <span className="font-medium tabular-nums">{formatINR(invoice.totalAmount)}</span>,
  },
  {
    header: "Status",
    cell: (invoice) => <StatusCell status={invoice.status} />,
  },
  {
    header: "",
    className: "text-right",
    cell: (invoice) => (
      <Link
        aria-label={`View ${invoice.type} invoice ${invoice.invoiceNumber}`}
        className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
        to={invoice.href}
      >
        View
        <ArrowUpRight aria-hidden="true" className="size-3.5" />
      </Link>
    ),
  },
]

export function RecentInvoicesTable({ invoices, isLoading = false }: RecentInvoicesTableProps) {
  return (
    <div className="overflow-x-auto">
      <DataTable
        columns={columns}
        data={invoices}
        emptyMessage="No purchase or sales invoices have been recorded yet."
        getRowId={(invoice) => `${invoice.type}-${invoice.id}`}
        isLoading={isLoading}
      />
    </div>
  )
}
