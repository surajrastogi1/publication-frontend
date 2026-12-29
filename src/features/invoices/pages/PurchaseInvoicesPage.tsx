import { useMemo, useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { Download, Eye, FileText, MoreHorizontal, Plus, RefreshCw, ShoppingCart } from "lucide-react"
import { Badge } from "@/components/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/card"
import { EmptyState } from "@/components/common/EmptyState"
import { PageHeader } from "@/components/common/PageHeader"
import { SearchInput } from "@/components/common/SearchInput"
import { StatusBadge, type StatusVariant } from "@/components/common/StatusBadge"
import { TableSkeleton } from "@/components/common/LoadingSkeleton"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/dropdown-menu"
import { DataTable, type DataTableColumn } from "@/components/tables/DataTable"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/select"
import { useDownloadInvoicePdf, usePurchaseInvoices } from "@/features/invoices/hooks/useInvoices"
import type { InvoiceExtractionStatus, PurchaseInvoice } from "@/features/invoices/types/invoice.types"
import { formatInvoiceDate, formatInvoiceMoney, formatInvoiceStatus } from "@/features/invoices/utils/invoice-format"
import { usePublications } from "@/features/publications/hooks/usePublications"

const ALL_FILTER = "__all__"

const purchaseStatuses: InvoiceExtractionStatus[] = [
  "pending",
  "extracted",
  "reviewed",
  "confirmed",
  "failed",
]

const statusVariants: Partial<Record<InvoiceExtractionStatus, StatusVariant>> = {
  pending: "pending",
  extracted: "extracted",
  reviewed: "reviewed",
  confirmed: "confirmed",
  failed: "failed",
}

function toExtractionStatus(value: string): InvoiceExtractionStatus | undefined {
  return purchaseStatuses.find((status) => status === value)
}

function localInvoiceDate(value: string | null) {
  return formatInvoiceDate(value)
}

export function PurchaseInvoicesPage() {
  const navigate = useNavigate()
  const [search, setSearch] = useState("")
  const [publicationId, setPublicationId] = useState("")
  const [status, setStatus] = useState("")
  const publicationsQuery = usePublications()
  const invoiceQuery = usePurchaseInvoices({
    publication_id: publicationId || undefined,
    extraction_status: toExtractionStatus(status),
  })
  const download = useDownloadInvoicePdf()
  const publicationPages = publicationsQuery.data?.pages
  const publications = useMemo(() => publicationPages?.flat() ?? [], [publicationPages])
  const publicationById = useMemo(
    () => new Map(publications.map((publication) => [publication.id, publication.name])),
    [publications]
  )
  const allInvoices = invoiceQuery.data?.pages.flatMap((page) => page) ?? []
  const filteredInvoices = allInvoices.filter((invoice) => {
    const publicationName = publicationById.get(invoice.publication_id) ?? ""
    const term = search.trim().toLocaleLowerCase()
    return !term
      || invoice.invoice_number.toLocaleLowerCase().includes(term)
      || publicationName.toLocaleLowerCase().includes(term)
  })

  const columns: DataTableColumn<PurchaseInvoice>[] = [
    {
      header: "Invoice #",
      cell: (invoice) => (
        <span className="font-medium">{invoice.invoice_number}</span>
      ),
    },
    {
      header: "Date",
      cell: (invoice) => localInvoiceDate(invoice.invoice_date),
    },
    {
      header: "Publication",
      cell: (invoice) => publicationById.get(invoice.publication_id) ?? invoice.publication_id,
    },
    {
      header: "Items / Qty",
      cell: (invoice) => (
        <span className="tabular-nums">
          {invoice.items.length} items · {invoice.items.reduce((total, item) => total + item.quantity, 0)} qty
        </span>
      ),
    },
    {
      header: "Grand total",
      className: "text-right",
      cell: (invoice) => (
        <span className="font-medium tabular-nums">{formatInvoiceMoney(invoice.total_amount)}</span>
      ),
    },
    {
      header: "Status",
      cell: (invoice) => {
        const variant = statusVariants[invoice.extraction_status]
        return variant
          ? <StatusBadge status={variant} />
          : <Badge variant="outline" className="capitalize">{formatInvoiceStatus(invoice.extraction_status)}</Badge>
      },
    },
    {
      header: "",
      className: "w-12 text-right",
      cell: (invoice) => (
        <DropdownMenu>
          <DropdownMenuTrigger
            aria-label={`Actions for purchase invoice ${invoice.invoice_number}`}
            className="inline-flex size-8 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <MoreHorizontal aria-hidden="true" className="size-4" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => navigate(`/invoices/review/${invoice.id}`)}>
              <Eye aria-hidden="true" />
              {invoice.extraction_status === "confirmed" ? "View invoice" : "Review invoice"}
            </DropdownMenuItem>
            {invoice.extraction_status === "confirmed" && (
              <DropdownMenuItem
                onClick={() => navigate(`/invoices/sales/new?purchase_invoice_id=${encodeURIComponent(invoice.id)}`)}
              >
                <ShoppingCart aria-hidden="true" />
                Generate sales invoice
              </DropdownMenuItem>
            )}
            <DropdownMenuItem
              disabled={download.isPending || !invoice.document_id}
              onClick={() => download.mutate({ type: "purchase", invoiceId: invoice.id })}
            >
              <Download aria-hidden="true" />
              Download original PDF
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
          <Button render={<Link to="/invoices/upload" />}>
            <Plus aria-hidden="true" />
            Upload invoice PDF
          </Button>
        }
        description="Purchase invoices received from publications."
        title="Purchase Invoices"
      />

      <Card className="border border-slate-200 shadow-none">
        <CardContent className="space-y-4 pt-5">
          <div className="grid gap-3 md:grid-cols-[minmax(15rem,1fr)_minmax(12rem,0.6fr)_minmax(12rem,0.5fr)]">
            <div className="space-y-1.5">
              <label className="text-sm font-medium" htmlFor="purchase-invoice-search">Search invoices</label>
              <SearchInput
                id="purchase-invoice-search"
                onChange={(event) => setSearch(event.target.value)}
                onClear={() => setSearch("")}
                placeholder="Invoice number or publication"
                value={search}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium" htmlFor="purchase-publication-filter">Publication</label>
              <Select
                onValueChange={(value) => setPublicationId(value === ALL_FILTER ? "" : value ?? "")}
                value={publicationId || ALL_FILTER}
              >
                <SelectTrigger className="w-full" id="purchase-publication-filter">
                  <SelectValue placeholder="All publications" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={ALL_FILTER}>All publications</SelectItem>
                  {publications.map((publication) => (
                    <SelectItem key={publication.id} value={publication.id}>{publication.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {publicationsQuery.hasNextPage && (
                <Button
                  disabled={publicationsQuery.isFetchingNextPage}
                  onClick={() => void publicationsQuery.fetchNextPage()}
                  size="sm"
                  type="button"
                  variant="outline"
                >
                  {publicationsQuery.isFetchingNextPage ? "Loading..." : "Load more publications"}
                </Button>
              )}
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium" htmlFor="purchase-status-filter">Extraction status</label>
              <Select
                onValueChange={(value) => setStatus(value === ALL_FILTER ? "" : value ?? "")}
                value={status || ALL_FILTER}
              >
                <SelectTrigger className="w-full" id="purchase-status-filter">
                  <SelectValue placeholder="All statuses" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={ALL_FILTER}>All statuses</SelectItem>
                  {purchaseStatuses.map((value) => (
                    <SelectItem key={value} value={value}>{formatInvoiceStatus(value)}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <p className="text-xs text-muted-foreground">
            The backend does not provide invoice-number search; text search matches the currently loaded results.
          </p>
          {publicationsQuery.isError && (
            <p className="text-sm text-amber-800" role="status">
              Publication names could not be loaded; invoice IDs are shown where names are unavailable.
              <Button className="ml-2" onClick={() => void publicationsQuery.refetch()} size="sm" variant="outline">
                Retry publications
              </Button>
            </p>
          )}
        </CardContent>
      </Card>

      {invoiceQuery.isLoading ? (
        <TableSkeleton rows={5} columns={7} />
      ) : invoiceQuery.isError && allInvoices.length === 0 ? (
        <EmptyState
          action={
            <Button onClick={() => void invoiceQuery.refetch()} variant="outline">
              <RefreshCw aria-hidden="true" />
              Retry
            </Button>
          }
          description="Purchase invoices could not be loaded. Check your connection and retry."
          icon={FileText}
          title="Unable to load purchase invoices"
        />
      ) : (
        <>
          <div className="overflow-x-auto">
            <DataTable
              columns={columns}
              data={filteredInvoices}
              emptyMessage={search ? "No loaded invoices match this search." : "No purchase invoices have been recorded yet."}
              getRowId={(invoice) => invoice.id}
              isLoading={false}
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
    </section>
  )
}
