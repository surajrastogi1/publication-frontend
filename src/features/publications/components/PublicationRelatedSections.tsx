import { useState } from "react"
import { Link } from "react-router-dom"
import { AlertCircle, Layers, Plus, Receipt, RefreshCw } from "lucide-react"
import { Badge } from "@/components/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/card"
import { EmptyState } from "@/components/common/EmptyState"
import { StatusBadge, type StatusVariant } from "@/components/common/StatusBadge"
import { TableSkeleton } from "@/components/common/LoadingSkeleton"
import { DataTable, type DataTableColumn } from "@/components/tables/DataTable"
import { SeriesFormDialog } from "@/features/series/components/SeriesFormDialog"
import { useCreateSeries } from "@/features/series/hooks/useSeries"
import {
  usePublicationPurchaseInvoices,
  usePublicationSeries,
} from "@/features/publications/hooks/usePublications"
import type {
  PublicationAmount,
  PublicationPurchaseInvoice,
  PublicationSeries,
} from "@/features/publications/types/publication.types"

const invoiceStatusVariants: Record<string, StatusVariant> = {
  confirmed: "confirmed",
  draft: "draft",
  extracted: "extracted",
  failed: "failed",
  reviewed: "reviewed",
}

function formatAmount(amount: PublicationAmount) {
  const value = typeof amount === "number" ? amount : Number(amount)
  return Number.isFinite(value)
    ? new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0,
      }).format(value)
    : "—"
}

function formatDate(value: string | null) {
  if (!value) return "—"
  const date = new Date(/^\d{4}-\d{2}-\d{2}$/.test(value) ? `${value}T00:00:00` : value)
  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })
}

function SectionError({ onRetry }: { onRetry: () => void }) {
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

function SeriesSection({
  publicationId,
  publicationName,
}: {
  publicationId: string
  publicationName: string
}) {
  const { data, isError, isLoading, refetch } = usePublicationSeries(publicationId)
  const createSeriesMutation = useCreateSeries()
  const [addSeriesOpen, setAddSeriesOpen] = useState(false)
  const columns: DataTableColumn<PublicationSeries>[] = [
    {
      header: "Series",
      cell: (series) => <span className="font-medium">{series.name}</span>,
    },
    {
      header: "Description",
      cell: (series) => series.description || "—",
    },
    {
      header: "Status",
      cell: (series) => <StatusBadge status={series.is_active ? "active" : "inactive"} />,
    },
  ]

  return (
    <Card className="border border-slate-200 shadow-none">
      <CardHeader className="flex-row items-center justify-between gap-3">
        <div>
          <CardTitle>Associated series</CardTitle>
          <CardDescription>Series belonging to this publication.</CardDescription>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            onClick={() => setAddSeriesOpen(true)}
            size="sm"
            variant="default"
          >
            <Plus aria-hidden="true" />
            Add series
          </Button>
          <Button
            render={<Link to={`/series?publication_id=${encodeURIComponent(publicationId)}`} />}
            size="sm"
            variant="outline"
          >
            Manage series
          </Button>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        {isLoading ? (
          <TableSkeleton rows={3} columns={3} />
        ) : isError ? (
          <SectionError onRetry={() => void refetch()} />
        ) : data && data.length > 0 ? (
          <div className="overflow-x-auto">
            <DataTable
              columns={columns}
              data={data}
              getRowId={(series) => series.id}
            />
          </div>
        ) : (
          <EmptyState
            description="No series are associated with this publication yet."
            icon={Layers}
            title="No associated series"
          />
        )}
      </CardContent>
      <SeriesFormDialog
        key={addSeriesOpen ? "open" : "closed"}
        initialPublicationId={publicationId}
        initialPublicationName={publicationName}
        onOpenChange={setAddSeriesOpen}
        onSubmit={async (payload, existingSeries) => {
          if (existingSeries) return
          await createSeriesMutation.mutateAsync(payload)
        }}
        open={addSeriesOpen}
        series={null}
      />
    </Card>
  )
}

function InvoiceStatus({ status }: { status: string }) {
  const variant = invoiceStatusVariants[status.toLowerCase()]
  return variant
    ? <StatusBadge status={variant} />
    : <Badge variant="outline" className="capitalize">{status.replaceAll("_", " ")}</Badge>
}

function PurchaseInvoicesSection({ publicationId }: { publicationId: string }) {
  const { data, isError, isLoading, refetch } = usePublicationPurchaseInvoices(publicationId)
  const columns: DataTableColumn<PublicationPurchaseInvoice>[] = [
    {
      header: "Invoice",
      cell: (invoice) => <span className="font-medium">{invoice.invoice_number}</span>,
    },
    {
      header: "Invoice date",
      cell: (invoice) => formatDate(invoice.invoice_date),
    },
    {
      header: "Total",
      className: "text-right",
      cell: (invoice) => <span className="tabular-nums">{formatAmount(invoice.total_amount)}</span>,
    },
    {
      header: "Status",
      cell: (invoice) => <InvoiceStatus status={invoice.extraction_status} />,
    },
    {
      header: "",
      className: "text-right",
      cell: (invoice) => (
        <Button
          render={<Link to={`/invoices/review/${invoice.id}`} />}
          size="sm"
          variant="outline"
        >
          View / review
        </Button>
      ),
    },
  ]

  return (
    <Card className="border border-slate-200 shadow-none">
      <CardHeader className="flex-row items-center justify-between gap-3">
        <div>
          <CardTitle>Purchase invoices</CardTitle>
          <CardDescription>Latest invoices recorded for this publication.</CardDescription>
        </div>
        <Button render={<Link to="/invoices/purchase" />} size="sm" variant="outline">
          View invoices
        </Button>
      </CardHeader>
      <CardContent className="pt-0">
        {isLoading ? (
          <TableSkeleton rows={3} columns={5} />
        ) : isError ? (
          <SectionError onRetry={() => void refetch()} />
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
            description="No purchase invoices are associated with this publication yet."
            icon={Receipt}
            title="No purchase invoices"
          />
        )}
      </CardContent>
    </Card>
  )
}

export function PublicationRelatedSections({
  publicationId,
  publicationName,
}: {
  publicationId: string
  publicationName: string
}) {
  return (
    <div className="grid gap-6 xl:grid-cols-2">
      <SeriesSection publicationId={publicationId} publicationName={publicationName} />
      <PurchaseInvoicesSection publicationId={publicationId} />
    </div>
  )
}
