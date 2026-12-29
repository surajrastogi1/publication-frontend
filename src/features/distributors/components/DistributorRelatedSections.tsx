import { useState } from "react"
import { Link } from "react-router-dom"
import {
  AlertCircle,
  BookOpen,
  CreditCard,
  FileText,
  Link2,
  RefreshCw,
  Unlink,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/card"
import { EmptyState } from "@/components/common/EmptyState"
import { StatusBadge } from "@/components/common/StatusBadge"
import { TableSkeleton } from "@/components/common/LoadingSkeleton"
import { DataTable, type DataTableColumn } from "@/components/tables/DataTable"
import { ConfirmDialog } from "@/components/common/ConfirmDialog"
import {
  useDistributorAssignedSeries,
  useDistributorLedger,
  useDistributorPayments,
  useDistributorSalesInvoices,
} from "@/features/distributors/hooks/useDistributors"
import type {
  AssignedSeries,
  DistributorAmount,
  DistributorPayment,
  DistributorSalesInvoice,
} from "@/features/distributors/types/distributor.types"
import { formatINR, formatInvoiceDate } from "@/features/dashboard/utils/dashboard-format"
import { AssignSeriesDialog } from "@/features/series/components/AssignSeriesDialog"
import { useUnassignDistributorFromSeries } from "@/features/series/hooks/useSeries"
import { LedgerSummaryCards } from "@/features/ledgers/components/LedgerSummaryCards"
import { RecordPaymentDialog } from "@/features/payments/components/RecordPaymentDialog"

function RelatedError({ onRetry }: { onRetry: () => void }) {
  return (
    <EmptyState
      action={
        <Button onClick={onRetry} variant="outline">
          <RefreshCw aria-hidden="true" />
          Retry
        </Button>
      }
      description="This section could not be loaded. Please retry."
      icon={AlertCircle}
      title="Unable to load related records"
    />
  )
}

function formatAmount(value: DistributorAmount) {
  return formatINR(value)
}

function SeriesSection({ distributorId }: { distributorId: string }) {
  const { data, isError, isLoading, refetch } = useDistributorAssignedSeries(distributorId)
  const [assignOpen, setAssignOpen] = useState(false)
  const [assignmentToRemove, setAssignmentToRemove] = useState<AssignedSeries | null>(null)
  const unassign = useUnassignDistributorFromSeries()
  const columns: DataTableColumn<AssignedSeries>[] = [
    {
      header: "Series",
      cell: (item) => (
        <span className="font-medium">{item.series?.name ?? `Series ${item.assignment.series_id}`}</span>
      ),
    },
    {
      header: "Description",
      cell: (item) => item.series?.description || "—",
    },
    {
      header: "Status",
      cell: (item) => (
        <StatusBadge
          status={item.assignment.is_active && item.series?.is_active !== false ? "active" : "inactive"}
        />
      ),
    },
    {
      header: "",
      className: "w-12 text-right",
      cell: (item) => item.assignment.is_active ? (
        <Button
          aria-label={`Unassign ${item.series?.name ?? "series"}`}
          onClick={() => setAssignmentToRemove(item)}
          size="icon-sm"
          title="Unassign series"
          variant="ghost"
        >
          <Unlink aria-hidden="true" />
        </Button>
      ) : null,
    },
  ]

  return (
    <Card className="border border-slate-200 shadow-none">
      <CardHeader className="flex-row items-center justify-between gap-3">
        <div>
          <CardTitle>Assigned series</CardTitle>
          <CardDescription>Series currently or previously assigned to this distributor.</CardDescription>
        </div>
        <div className="flex gap-2">
          <Button onClick={() => setAssignOpen(true)} size="sm">
            <Link2 aria-hidden="true" />
            Assign series
          </Button>
          <Button render={<Link to="/series" />} size="sm" variant="outline">
            Manage series
          </Button>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        {isLoading ? (
          <TableSkeleton rows={3} columns={4} />
        ) : isError ? (
          <RelatedError onRetry={() => void refetch()} />
        ) : data && data.length > 0 ? (
          <div className="overflow-x-auto">
            <DataTable
              columns={columns}
              data={data}
              getRowId={(item) => item.assignment.id}
            />
          </div>
        ) : (
          <EmptyState
            description="No series are assigned to this distributor yet."
            icon={BookOpen}
            title="No assigned series"
          />
        )}
      </CardContent>
      <AssignSeriesDialog
        distributorId={distributorId}
        onOpenChange={setAssignOpen}
        open={assignOpen}
      />
      <ConfirmDialog
        confirmLabel="Unassign series"
        description={
          assignmentToRemove
            ? `Unassign ${assignmentToRemove.series?.name ?? "this series"} from the distributor?`
            : "Unassign this series from the distributor?"
        }
        isLoading={unassign.isPending}
        onConfirm={() => {
          if (assignmentToRemove) {
            unassign.mutate({
              seriesId: assignmentToRemove.assignment.series_id,
              distributorId: assignmentToRemove.assignment.distributor_id,
            }, {
              onSuccess: () => setAssignmentToRemove(null),
            })
          }
        }}
        onOpenChange={(open) => {
          if (!open && !unassign.isPending) setAssignmentToRemove(null)
        }}
        open={assignmentToRemove !== null}
        title="Unassign series"
        variant="destructive"
      />
    </Card>
  )
}

function SalesInvoicesSection({ distributorId }: { distributorId: string }) {
  const { data, isError, isLoading, refetch } = useDistributorSalesInvoices(distributorId)
  const columns: DataTableColumn<DistributorSalesInvoice>[] = [
    {
      header: "Invoice",
      cell: (invoice) => <span className="font-medium">{invoice.invoice_number}</span>,
    },
    {
      header: "Invoice date",
      cell: (invoice) => formatInvoiceDate(invoice.invoice_date),
    },
    {
      header: "Total",
      className: "text-right",
      cell: (invoice) => <span className="tabular-nums">{formatAmount(invoice.total_amount)}</span>,
    },
    {
      header: "",
      className: "text-right",
      cell: (invoice) => (
        <Button
          render={<Link to={`/invoices/sales/${invoice.id}`} />}
          size="sm"
          variant="outline"
        >
          View details
        </Button>
      ),
    },
  ]

  return (
    <Card className="border border-slate-200 shadow-none">
      <CardHeader className="flex-row items-center justify-between gap-3">
        <div>
          <CardTitle>Sales invoices</CardTitle>
          <CardDescription>Latest invoices issued to this distributor.</CardDescription>
        </div>
        <Button render={<Link to="/invoices/sales" />} size="sm" variant="outline">
          View invoices
        </Button>
      </CardHeader>
      <CardContent className="pt-0">
        {isLoading ? (
          <TableSkeleton rows={3} columns={4} />
        ) : isError ? (
          <RelatedError onRetry={() => void refetch()} />
        ) : data && data.length > 0 ? (
          <div className="overflow-x-auto">
            <DataTable
              columns={columns}
              data={data}
              getRowId={(invoice) => invoice.id}
            />
          </div>
        ) : (
          <EmptyState
            description="No sales invoices have been issued to this distributor yet."
            icon={FileText}
            title="No sales invoices"
          />
        )}
      </CardContent>
    </Card>
  )
}

function FinancialActivitySection({ distributorId }: { distributorId: string }) {
  const ledgerQuery = useDistributorLedger(distributorId)
  const paymentsQuery = useDistributorPayments(distributorId)
  const [recordPaymentOpen, setRecordPaymentOpen] = useState(false)

  const paymentColumns: DataTableColumn<DistributorPayment>[] = [
    {
      header: "Date",
      cell: (payment) => formatInvoiceDate(payment.payment_date),
    },
    {
      header: "Amount",
      className: "text-right",
      cell: (payment) => <span className="tabular-nums">{formatAmount(payment.amount)}</span>,
    },
    {
      header: "Method",
      cell: (payment) => payment.payment_method?.replaceAll("_", " ") ?? "—",
    },
    {
      header: "Reference",
      cell: (payment) => payment.reference_number || "—",
    },
  ]

  const ledgerEntries = ledgerQuery.data?.entries.slice(-10).reverse() ?? []
  const ledgerColumns: DataTableColumn<(typeof ledgerEntries)[number]>[] = [
    {
      header: "Date",
      cell: (entry) => formatInvoiceDate(entry.transaction_date),
    },
    {
      header: "Transaction",
      cell: (entry) => entry.description || entry.transaction_type.replaceAll("_", " "),
    },
    {
      header: "Debit",
      className: "text-right",
      cell: (entry) => formatAmount(entry.debit),
    },
    {
      header: "Credit",
      className: "text-right",
      cell: (entry) => formatAmount(entry.credit),
    },
    {
      header: "Balance",
      className: "text-right",
      cell: (entry) => <span className="font-medium tabular-nums">{formatAmount(entry.running_balance)}</span>,
    },
  ]

  return (
    <Card className="border border-slate-200 shadow-none">
      <CardHeader className="flex-row items-center justify-between gap-3">
        <div>
          <CardTitle>Ledger & payments</CardTitle>
          <CardDescription>Distributor balance and recent payment activity.</CardDescription>
        </div>
        <div className="flex gap-2">
          <Button onClick={() => setRecordPaymentOpen(true)} size="sm">
            <CreditCard aria-hidden="true" />
            Record payment
          </Button>
          <Button
            render={<Link to={`/ledgers?party_type=distributor&party_id=${encodeURIComponent(distributorId)}`} />}
            size="sm"
            variant="outline"
          >
            View ledger
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-6 pt-0">
        <section aria-label="Ledger summary" className="space-y-3">
          {ledgerQuery.isLoading ? (
            <TableSkeleton rows={2} columns={5} />
          ) : ledgerQuery.isError ? (
            <RelatedError onRetry={() => void ledgerQuery.refetch()} />
          ) : ledgerQuery.data ? (
            <>
              <LedgerSummaryCards
                isDateFiltered={false}
                partyType="distributor"
                summary={ledgerQuery.data}
              />
              {ledgerEntries.length > 0 ? (
                <div className="overflow-x-auto">
                  <DataTable
                    columns={ledgerColumns}
                    data={ledgerEntries}
                    getRowId={(entry) => entry.id}
                  />
                </div>
              ) : (
                <EmptyState
                  description="No ledger entries have been recorded for this distributor."
                  icon={CreditCard}
                  title="No ledger activity"
                />
              )}
            </>
          ) : (
            <EmptyState
              description="The distributor ledger has no summary."
              icon={CreditCard}
              title="No ledger data"
            />
          )}
        </section>

        <section aria-label="Recent payments" className="space-y-3">
          <h3 className="text-sm font-medium">Recent payments</h3>
          {paymentsQuery.isLoading ? (
            <TableSkeleton rows={3} columns={4} />
          ) : paymentsQuery.isError ? (
            <RelatedError onRetry={() => void paymentsQuery.refetch()} />
          ) : paymentsQuery.data && paymentsQuery.data.length > 0 ? (
            <div className="overflow-x-auto">
              <DataTable
                columns={paymentColumns}
                data={paymentsQuery.data}
                getRowId={(payment) => payment.id}
              />
            </div>
          ) : (
            <EmptyState
              description="No payments have been recorded for this distributor."
              icon={CreditCard}
              title="No payments"
            />
          )}
        </section>
      </CardContent>
      {recordPaymentOpen && (
        <RecordPaymentDialog
          distributorId={distributorId}
          onOpenChange={setRecordPaymentOpen}
          open={recordPaymentOpen}
        />
      )}
    </Card>
  )
}

export function DistributorRelatedSections({ distributorId }: { distributorId: string }) {
  return (
    <div className="space-y-6">
      <div className="grid gap-6 xl:grid-cols-2">
        <SeriesSection distributorId={distributorId} />
        <SalesInvoicesSection distributorId={distributorId} />
      </div>
      <FinancialActivitySection distributorId={distributorId} />
    </div>
  )
}
