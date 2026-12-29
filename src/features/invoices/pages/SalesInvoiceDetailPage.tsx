import { useState } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { ArrowLeft, Download, Printer, RefreshCw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { EmptyState } from "@/components/common/EmptyState"
import { PageHeader } from "@/components/common/PageHeader"
import { TableSkeleton } from "@/components/common/LoadingSkeleton"
import { useDistributor } from "@/features/distributors/hooks/useDistributors"
import {
  useDownloadInvoicePdf,
  usePurchaseInvoiceById,
  useSalesInvoiceById,
} from "@/features/invoices/hooks/useInvoices"
import { formatInvoiceDate, formatInvoiceMoney } from "@/features/invoices/utils/invoice-format"
import { usePublication } from "@/features/publications/hooks/usePublications"
import { useSeriesById } from "@/features/series/hooks/useSeries"
import { RecordPaymentDialog } from "@/features/payments/components/RecordPaymentDialog"

export function SalesInvoiceDetailPage() {
  const { invoiceId = "" } = useParams<{ invoiceId: string }>()
  const navigate = useNavigate()
  const [recordPaymentOpen, setRecordPaymentOpen] = useState(false)
  const invoiceQuery = useSalesInvoiceById(invoiceId)
  const invoice = invoiceQuery.data
  const distributorQuery = useDistributor(invoice?.distributor_id ?? "")
  const purchaseQuery = usePurchaseInvoiceById(invoice?.purchase_invoice_id ?? "")
  const publicationQuery = usePublication(purchaseQuery.data?.publication_id ?? "")
  const seriesQuery = useSeriesById(invoice?.series_id ?? "")
  const download = useDownloadInvoicePdf()

  if (invoiceQuery.isLoading) return <TableSkeleton rows={6} columns={2} />

  if (!invoice) {
    return (
      <EmptyState
        action={
          <div className="flex flex-wrap justify-center gap-2">
            <Button onClick={() => void invoiceQuery.refetch()} variant="outline">
              <RefreshCw aria-hidden="true" />
              Retry
            </Button>
            <Button onClick={() => navigate("/invoices/sales")} variant="outline">
              <ArrowLeft aria-hidden="true" />
              Sales invoices
            </Button>
          </div>
        }
        description="The sales invoice could not be loaded. Check your connection and try again."
        title="Unable to load sales invoice"
      />
    )
  }

  const distributor = distributorQuery.data
  const publication = publicationQuery.data
  const purchaseInvoice = purchaseQuery.data

  return (
    <section className="space-y-6">
      <PageHeader
        actions={
          <div className="flex flex-wrap gap-2 print:hidden">
            <Button onClick={() => navigate("/invoices/sales")} size="sm" variant="outline">
              <ArrowLeft aria-hidden="true" />
              Sales invoices
            </Button>
            <Button
              disabled={download.isPending}
              onClick={() => download.mutate({ type: "sales", invoiceId: invoice.id })}
              size="sm"
              variant="outline"
            >
              <Download aria-hidden="true" />
              {download.isPending ? "Preparing PDF..." : "Download PDF"}
            </Button>
            <Button onClick={() => window.print()} size="sm">
              <Printer aria-hidden="true" />
              Print
            </Button>
            <Button onClick={() => setRecordPaymentOpen(true)} size="sm" variant="outline">
              Record payment
            </Button>
          </div>
        }
        description="Sales invoice issued to a distributor. The backend generates its PDF on first download."
        title={`Sales Invoice ${invoice.invoice_number}`}
      />

      <p className="rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-muted-foreground print:hidden">
        The payment action records against the distributor ledger only; the API cannot allocate this payment to the displayed invoice or return an invoice payment status.
      </p>

      {(distributorQuery.isError || purchaseQuery.isError || publicationQuery.isError) && (
        <p className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900" role="status">
          Some related publication or distributor details could not be loaded. The saved invoice data is still available below.
        </p>
      )}

      <article className="sales-invoice-print mx-auto max-w-5xl space-y-6 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
        <header className="flex flex-col justify-between gap-6 border-b border-slate-200 pb-6 sm:flex-row">
          <div className="space-y-1">
            <p className="text-sm font-medium uppercase tracking-wide text-muted-foreground">Publication billing</p>
            <h2 className="text-2xl font-semibold">Sales Invoice</h2>
            <p className="text-sm text-muted-foreground">Invoice number: {invoice.invoice_number}</p>
            <p className="text-sm text-muted-foreground">Invoice date: {formatInvoiceDate(invoice.invoice_date)}</p>
          </div>
          <dl className="grid gap-2 text-sm sm:min-w-60">
            <div className="flex justify-between gap-6">
              <dt className="text-muted-foreground">Applied discount</dt>
              <dd className="font-medium tabular-nums">{invoice.applied_discount_percent}%</dd>
            </div>
            <div className="flex justify-between gap-6">
              <dt className="text-muted-foreground">Source purchase invoice</dt>
              <dd className="font-medium">{purchaseInvoice?.invoice_number ?? invoice.purchase_invoice_id}</dd>
            </div>
            {invoice.series_id && (
              <div className="flex justify-between gap-6">
                <dt className="text-muted-foreground">Series</dt>
                <dd className="font-medium">{seriesQuery.data?.name ?? invoice.series_id}</dd>
              </div>
            )}
          </dl>
        </header>

        <div className="grid gap-4 sm:grid-cols-2">
          <section className="rounded-lg border border-slate-200 p-4">
            <h3 className="text-sm font-semibold">Publication reference</h3>
            {publicationQuery.isLoading ? (
              <p className="mt-2 text-sm text-muted-foreground">Loading publication details...</p>
            ) : publication ? (
              <div className="mt-2 space-y-1 text-sm">
                <p className="font-medium">{publication.name}</p>
                {publication.address && <p className="whitespace-pre-line text-muted-foreground">{publication.address}</p>}
                {publication.phone && <p className="text-muted-foreground">Phone: {publication.phone}</p>}
                {publication.email && <p className="text-muted-foreground">{publication.email}</p>}
                {publication.gstin && <p className="text-muted-foreground">GSTIN: {publication.gstin}</p>}
              </div>
            ) : (
              <p className="mt-2 break-all text-sm text-muted-foreground">{purchaseInvoice?.publication_id ?? "Publication details unavailable"}</p>
            )}
          </section>
          <section className="rounded-lg border border-slate-200 p-4">
            <h3 className="text-sm font-semibold">Bill to</h3>
            {distributorQuery.isLoading ? (
              <p className="mt-2 text-sm text-muted-foreground">Loading distributor details...</p>
            ) : distributor ? (
              <div className="mt-2 space-y-1 text-sm">
                <p className="font-medium">{distributor.name}</p>
                {distributor.business_name && <p>{distributor.business_name}</p>}
                {distributor.address && <p className="whitespace-pre-line text-muted-foreground">{distributor.address}</p>}
                {[distributor.city, distributor.state].filter(Boolean).join(", ") && (
                  <p className="text-muted-foreground">{[distributor.city, distributor.state].filter(Boolean).join(", ")}</p>
                )}
                {distributor.phone && <p className="text-muted-foreground">Phone: {distributor.phone}</p>}
                {distributor.email && <p className="text-muted-foreground">{distributor.email}</p>}
                {distributor.gstin && <p className="text-muted-foreground">GSTIN: {distributor.gstin}</p>}
              </div>
            ) : (
              <p className="mt-2 break-all text-sm text-muted-foreground">{invoice.distributor_id}</p>
            )}
          </section>
        </div>

        <section aria-label="Sales invoice line items" className="overflow-x-auto">
          <table className="w-full min-w-[42rem] text-sm">
            <thead>
              <tr className="border-b bg-slate-50 text-left">
                <th className="px-3 py-3 font-medium">Book / item</th>
                <th className="px-3 py-3 text-right font-medium">Qty</th>
                <th className="px-3 py-3 text-right font-medium">MRP</th>
                <th className="px-3 py-3 text-right font-medium">Discount</th>
                <th className="px-3 py-3 text-right font-medium">Net rate</th>
                <th className="px-3 py-3 text-right font-medium">Line total</th>
              </tr>
            </thead>
            <tbody>
              {invoice.items.map((item) => (
                <tr className="border-b last:border-0" key={item.id}>
                  <td className="px-3 py-3">
                    <p className="font-medium">{item.book_name}</p>
                    {item.isbn && <p className="text-xs text-muted-foreground">ISBN {item.isbn}</p>}
                  </td>
                  <td className="px-3 py-3 text-right tabular-nums">{item.quantity}</td>
                  <td className="px-3 py-3 text-right tabular-nums">{formatInvoiceMoney(item.mrp)}</td>
                  <td className="px-3 py-3 text-right tabular-nums">{item.discount_percent}%</td>
                  <td className="px-3 py-3 text-right tabular-nums">{formatInvoiceMoney(item.net_unit_price)}</td>
                  <td className="px-3 py-3 text-right font-medium tabular-nums">{formatInvoiceMoney(item.line_total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {invoice.items.length === 0 && (
            <EmptyState description="No line items were returned for this sales invoice." title="No line items" />
          )}
        </section>

        <section className="ml-auto max-w-sm space-y-2 border-t border-slate-200 pt-4 text-sm">
          <div className="flex justify-between gap-6">
            <span className="text-muted-foreground">Subtotal</span>
            <span className="tabular-nums">{formatInvoiceMoney(invoice.subtotal)}</span>
          </div>
          <div className="flex justify-between gap-6">
            <span className="text-muted-foreground">Tax / GST</span>
            <span className="tabular-nums">{formatInvoiceMoney(invoice.tax_amount)}</span>
          </div>
          <div className="flex justify-between gap-6 border-t border-slate-200 pt-3 text-base font-semibold">
            <span>Grand total</span>
            <span className="tabular-nums">{formatInvoiceMoney(invoice.total_amount)}</span>
          </div>
        </section>

        {invoice.notes && (
          <p className="border-t border-slate-200 pt-4 text-sm">
            <span className="font-medium">Notes:</span> {invoice.notes}
          </p>
        )}
      </article>
      {recordPaymentOpen && (
        <RecordPaymentDialog
          distributorId={invoice.distributor_id}
          onOpenChange={setRecordPaymentOpen}
          open={recordPaymentOpen}
        />
      )}
    </section>
  )
}
