import { Link } from "react-router-dom"
import { Badge } from "@/components/badge"
import { DataTable, type DataTableColumn } from "@/components/tables/DataTable"
import type { LedgerEntry } from "@/features/ledgers/types/ledger.types"
import { formatFinancialAmount, formatFinancialDate } from "@/utils/financial-format"

interface LedgerTableProps {
  entries: LedgerEntry[]
}

function transactionLink(entry: LedgerEntry) {
  if (entry.transaction_type === "purchase_invoice") {
    return `/invoices/review/${entry.transaction_id}`
  }
  if (entry.transaction_type === "sales_invoice") {
    return `/invoices/sales/${entry.transaction_id}`
  }
  return null
}

export function LedgerTable({ entries }: LedgerTableProps) {
  const columns: DataTableColumn<LedgerEntry>[] = [
    {
      header: "Date",
      cell: (entry) => formatFinancialDate(entry.transaction_date),
    },
    {
      header: "Reference / invoice #",
      cell: (entry) => {
        const destination = transactionLink(entry)
        const shortId = entry.transaction_id.slice(0, 8)
        return destination
          ? <Link className="font-mono text-xs text-primary underline-offset-4 hover:underline" to={destination} title={entry.transaction_id}>{shortId}</Link>
          : <span className="font-mono text-xs" title={entry.transaction_id}>{shortId}</span>
      },
    },
    {
      header: "Description / type",
      cell: (entry) => (
        <div className="space-y-1">
          <Badge variant="outline" className="capitalize">{entry.transaction_type.replaceAll("_", " ")}</Badge>
          {entry.description && <p className="max-w-sm text-xs text-muted-foreground">{entry.description}</p>}
        </div>
      ),
    },
    {
      header: "Debit",
      className: "text-right",
      cell: (entry) => <span className="tabular-nums">{formatFinancialAmount(entry.debit)}</span>,
    },
    {
      header: "Credit",
      className: "text-right",
      cell: (entry) => <span className="tabular-nums">{formatFinancialAmount(entry.credit)}</span>,
    },
    {
      header: "Running balance",
      className: "text-right",
      cell: (entry) => <span className="font-medium tabular-nums">{formatFinancialAmount(entry.running_balance)}</span>,
    },
  ]

  return (
    <div className="overflow-x-auto print:overflow-visible">
      <DataTable
        columns={columns}
        data={entries}
        emptyMessage="No ledger entries exist for this party and date range."
        getRowId={(entry) => entry.id}
      />
    </div>
  )
}
