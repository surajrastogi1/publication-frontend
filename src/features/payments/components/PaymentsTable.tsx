import { Badge } from "@/components/badge"
import { DataTable, type DataTableColumn } from "@/components/tables/DataTable"
import type { Payment } from "@/features/payments/types/payment.types"
import { formatFinancialAmount, formatFinancialDate } from "@/utils/financial-format"

interface PaymentsTableProps {
  payments: Payment[]
  partyNames: Map<string, string>
}

export function PaymentsTable({ payments, partyNames }: PaymentsTableProps) {
  const columns: DataTableColumn<Payment>[] = [
    {
      header: "Payment date",
      cell: (payment) => formatFinancialDate(payment.payment_date),
    },
    {
      header: "Party",
      cell: (payment) => (
        <div className="space-y-1">
          <span className="font-medium">{partyNames.get(payment.party_id) ?? payment.party_id}</span>
          <div><Badge variant="outline" className="capitalize">{payment.party_type}</Badge></div>
        </div>
      ),
    },
    {
      header: "Linked invoice",
      cell: () => (
        <span className="text-muted-foreground" title="The payment API has no invoice link field.">
          Not linked
        </span>
      ),
    },
    {
      header: "Mode",
      cell: (payment) => payment.payment_method?.replaceAll("_", " ") ?? "—",
    },
    {
      header: "Reference",
      cell: (payment) => payment.reference_number || "—",
    },
    {
      header: "Amount",
      className: "text-right",
      cell: (payment) => (
        <span className="font-medium tabular-nums">{formatFinancialAmount(payment.amount)}</span>
      ),
    },
  ]

  return (
    <div className="overflow-x-auto">
      <DataTable
        columns={columns}
        data={payments}
        emptyMessage="No payments match the selected filters."
        getRowId={(payment) => payment.id}
      />
    </div>
  )
}
