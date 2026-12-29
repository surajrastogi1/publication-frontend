import { useMemo, useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { CreditCard, Download, Eye, FileText, MoreHorizontal, Plus, RefreshCw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/card"
import { EmptyState } from "@/components/common/EmptyState"
import { PageHeader } from "@/components/common/PageHeader"
import { SearchInput } from "@/components/common/SearchInput"
import { TableSkeleton } from "@/components/common/LoadingSkeleton"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/dropdown-menu"
import { DataTable, type DataTableColumn } from "@/components/tables/DataTable"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/select"
import { useDistributors } from "@/features/distributors/hooks/useDistributors"
import { useDownloadInvoicePdf, useSalesInvoices } from "@/features/invoices/hooks/useInvoices"
import { RecordPaymentDialog } from "@/features/payments/components/RecordPaymentDialog"
import type { SalesInvoice } from "@/features/invoices/types/invoice.types"
import { formatInvoiceDate, formatInvoiceMoney } from "@/features/invoices/utils/invoice-format"

const ALL_DISTRIBUTORS = "__all_distributors__"

export function SalesInvoicesPage() {
  const navigate = useNavigate()
  const [search, setSearch] = useState("")
  const [distributorId, setDistributorId] = useState("")
  const [paymentDistributorId, setPaymentDistributorId] = useState<string | null>(null)
  const distributorsQuery = useDistributors()
  const invoiceQuery = useSalesInvoices({ distributor_id: distributorId || undefined })
  const download = useDownloadInvoicePdf()
  const distributorPages = distributorsQuery.data?.pages
  const distributors = useMemo(() => distributorPages?.flat() ?? [], [distributorPages])
  const distributorById = useMemo(
    () => new Map(distributors.map((distributor) => [distributor.id, distributor.name])),
    [distributors]
  )
  const allInvoices = invoiceQuery.data?.pages.flatMap((page) => page) ?? []
  const filteredInvoices = allInvoices.filter((invoice) => {
    const distributorName = distributorById.get(invoice.distributor_id) ?? ""
    const term = search.trim().toLocaleLowerCase()
    return !term
      || invoice.invoice_number.toLocaleLowerCase().includes(term)
      || distributorName.toLocaleLowerCase().includes(term)
  })

  const columns: DataTableColumn<SalesInvoice>[] = [
    {
      header: "Invoice #",
      cell: (invoice) => (
        <span className="font-medium">{invoice.invoice_number}</span>
      ),
    },
    {
      header: "Date",
      cell: (invoice) => formatInvoiceDate(invoice.invoice_date),
    },
    {
      header: "Distributor",
      cell: (invoice) => distributorById.get(invoice.distributor_id) ?? invoice.distributor_id,
    },
    {
      header: "Grand total",
      className: "text-right",
      cell: (invoice) => (
        <span className="font-medium tabular-nums">{formatInvoiceMoney(invoice.total_amount)}</span>
      ),
    },
    {
      header: "Applied discount",
      className: "text-right",
      cell: (invoice) => <span className="tabular-nums">{invoice.applied_discount_percent}%</span>,
    },
    {
      header: "",
      className: "w-12 text-right",
      cell: (invoice) => (
        <DropdownMenu>
          <DropdownMenuTrigger
            aria-label={`Actions for sales invoice ${invoice.invoice_number}`}
            className="inline-flex size-8 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <MoreHorizontal aria-hidden="true" className="size-4" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => navigate(`/invoices/sales/${invoice.id}`)}>
              <Eye aria-hidden="true" />
              View details
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setPaymentDistributorId(invoice.distributor_id)}>
              <CreditCard aria-hidden="true" />
              Record party payment
            </DropdownMenuItem>
            <DropdownMenuItem
              disabled={download.isPending}
              onClick={() => download.mutate({ type: "sales", invoiceId: invoice.id })}
            >
              <Download aria-hidden="true" />
              Download PDF
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ]

  return (
    <section className="space-y-6">
      <PageHeader
        actions={
          <Button render={<Link to="/invoices/sales/new" />}>
            <Plus aria-hidden="true" />
            Create sales invoice
          </Button>
        }
        description="Sales invoices generated from confirmed purchase invoices."
        title="Sales Invoices"
      />

      <Card className="border border-slate-200 shadow-none">
        <CardContent className="space-y-4 pt-5">
          <div className="grid gap-3 md:grid-cols-[minmax(15rem,1fr)_minmax(14rem,0.65fr)]">
            <div className="space-y-1.5">
              <label className="text-sm font-medium" htmlFor="sales-invoice-search">Search invoices</label>
              <SearchInput
                id="sales-invoice-search"
                onChange={(event) => setSearch(event.target.value)}
                onClear={() => setSearch("")}
                placeholder="Invoice number or distributor"
                value={search}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium" htmlFor="sales-distributor-filter">Distributor</label>
              <Select
                onValueChange={(value) => setDistributorId(value === ALL_DISTRIBUTORS ? "" : value ?? "")}
                value={distributorId || ALL_DISTRIBUTORS}
              >
                <SelectTrigger className="w-full" id="sales-distributor-filter">
                  <SelectValue placeholder="All distributors" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={ALL_DISTRIBUTORS}>All distributors</SelectItem>
                  {distributors.map((distributor) => (
                    <SelectItem key={distributor.id} value={distributor.id}>{distributor.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {distributorsQuery.hasNextPage && (
                <Button
                  disabled={distributorsQuery.isFetchingNextPage}
                  onClick={() => void distributorsQuery.fetchNextPage()}
                  size="sm"
                  type="button"
                  variant="outline"
                >
                  {distributorsQuery.isFetchingNextPage ? "Loading..." : "Load more distributors"}
                </Button>
              )}
            </div>
          </div>
          <p className="text-xs text-muted-foreground">
            Search matches loaded results. The backend does not return invoice status or payment status and does not filter by either.
          </p>
          {distributorsQuery.isError && (
            <p className="text-sm text-amber-800" role="status">
              Distributor names could not be loaded; distributor IDs are shown where names are unavailable.
              <Button className="ml-2" onClick={() => void distributorsQuery.refetch()} size="sm" variant="outline">
                Retry distributors
              </Button>
            </p>
          )}
        </CardContent>
      </Card>

      {invoiceQuery.isLoading ? (
        <TableSkeleton rows={5} columns={6} />
      ) : invoiceQuery.isError && allInvoices.length === 0 ? (
        <EmptyState
          action={
            <Button onClick={() => void invoiceQuery.refetch()} variant="outline">
              <RefreshCw aria-hidden="true" />
              Retry
            </Button>
          }
          description="Sales invoices could not be loaded. Check your connection and retry."
          icon={FileText}
          title="Unable to load sales invoices"
        />
      ) : (
        <>
          <div className="overflow-x-auto">
            <DataTable
              columns={columns}
              data={filteredInvoices}
              emptyMessage={search ? "No loaded invoices match this search." : "No sales invoices have been created yet."}
              getRowId={(invoice) => invoice.id}
            />
          </div>
          {invoiceQuery.isFetchNextPageError && (
            <p className="text-sm text-destructive" role="alert">
              More invoices could not be loaded.
              <Button className="ml-2" onClick={() => void invoiceQuery.fetchNextPage()} size="sm" variant="outline">
                Retry
              </Button>
            </p>
          )}
          {invoiceQuery.hasNextPage && (
            <div className="flex justify-center">
              <Button
                disabled={invoiceQuery.isFetchingNextPage}
                onClick={() => void invoiceQuery.fetchNextPage()}
                variant="outline"
              >
                {invoiceQuery.isFetchingNextPage ? "Loading..." : "Load more invoices"}
              </Button>
            </div>
          )}
          {invoiceQuery.isError && allInvoices.length > 0 && (
            <p className="text-sm text-amber-800" role="status">
              Some invoices could not be loaded. The results already retrieved are still shown.
            </p>
          )}
        </>
      )}
      {paymentDistributorId && (
        <RecordPaymentDialog
          distributorId={paymentDistributorId}
          onOpenChange={(open) => {
            if (!open) setPaymentDistributorId(null)
          }}
          open
        />
      )}
    </section>
  )
}
