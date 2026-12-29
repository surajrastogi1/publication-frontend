import { useEffect, useRef } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { Controller, useFieldArray, useForm, useWatch } from "react-hook-form"
import { Link, useNavigate, useSearchParams } from "react-router-dom"
import { ArrowLeft, LoaderCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/card"
import { EmptyState } from "@/components/common/EmptyState"
import { PageHeader } from "@/components/common/PageHeader"
import { Input } from "@/components/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/select"
import { useDistributors } from "@/features/distributors/hooks/useDistributors"
import { GrossMarginPreviewCard } from "@/features/discounts/components/GrossMarginPreviewCard"
import { useCreateSalesInvoice, usePurchaseInvoiceById, usePurchaseInvoices } from "@/features/invoices/hooks/useInvoices"
import {
  salesInvoiceSchema,
  toSalesInvoiceCreatePayload,
  type SalesInvoiceFormValues,
} from "@/features/invoices/schemas/sales-invoice.schema"
import { formatInvoiceDate, formatInvoiceMoney } from "@/features/invoices/utils/invoice-format"
import { useSeries } from "@/features/series/hooks/useSeries"

const NO_VALUE = "__none__"

function getLocalDate() {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`
}

export function CreateSalesInvoicePage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const initialPurchaseInvoiceId = searchParams.get("purchase_invoice_id") ?? ""
  const distributorsQuery = useDistributors()
  const purchaseInvoicesQuery = usePurchaseInvoices({ extraction_status: "confirmed" })
  const {
    control,
    register,
    handleSubmit,
    setValue,
    formState: { errors, isValid },
  } = useForm<SalesInvoiceFormValues>({
    resolver: zodResolver(salesInvoiceSchema),
    mode: "onChange",
    defaultValues: {
      purchase_invoice_id: initialPurchaseInvoiceId,
      distributor_id: "",
      series_id: "",
      invoice_number: "",
      invoice_date: getLocalDate(),
      applied_discount_percent: "0",
      tax_amount: "0.00",
      notes: "",
      items: [],
    },
  })
  const { fields, replace } = useFieldArray({ control, name: "items" })
  const selectedPurchaseInvoiceId = useWatch({ control, name: "purchase_invoice_id" })
  const appliedDiscountPercent = useWatch({ control, name: "applied_discount_percent" })
  const taxAmount = useWatch({ control, name: "tax_amount" })
  const itemValues = useWatch({ control, name: "items" }) ?? []
  const purchaseInvoiceQuery = usePurchaseInvoiceById(selectedPurchaseInvoiceId ?? "")
  const selectedPurchaseInvoice = purchaseInvoiceQuery.data
  const seriesQuery = useSeries(
    "",
    selectedPurchaseInvoice?.publication_id ?? "",
    Boolean(selectedPurchaseInvoice?.publication_id)
  )
  const createInvoice = useCreateSalesInvoice()
  const loadedPurchaseInvoiceId = useRef("")

  useEffect(() => {
    if (
      !selectedPurchaseInvoice
      || selectedPurchaseInvoice.id !== selectedPurchaseInvoiceId
      || loadedPurchaseInvoiceId.current === selectedPurchaseInvoice.id
    ) {
      return
    }

    loadedPurchaseInvoiceId.current = selectedPurchaseInvoice.id
    replace(selectedPurchaseInvoice.items.map((item) => ({
      purchase_invoice_item_id: item.id,
      discount_percent: "",
    })))
  }, [replace, selectedPurchaseInvoice, selectedPurchaseInvoiceId])

  const distributors = distributorsQuery.data?.pages.flatMap((page) => page)
    .filter((distributor) => distributor.is_active) ?? []
  const purchaseInvoices = purchaseInvoicesQuery.data?.pages.flatMap((page) => page) ?? []
  const series = seriesQuery.data?.pages.flatMap((page) => page)
    .filter((item) => item.is_active) ?? []
  const previewOverrides = itemValues.flatMap((item) => {
    const percent = item.discount_percent.trim()
    return percent
      ? [{
          purchase_invoice_item_id: item.purchase_invoice_item_id,
          discount_percent: percent,
        }]
      : []
  })

  const submit = handleSubmit((values) => {
    if (selectedPurchaseInvoice?.extraction_status !== "confirmed") return
    createInvoice.mutate(toSalesInvoiceCreatePayload(values), {
      onSuccess: (invoice) => navigate(`/invoices/sales/${invoice.id}`),
    })
  })

  return (
    <section className="space-y-6">
      <PageHeader
        actions={
          <Button render={<Link to="/invoices/sales" />} variant="outline">
            <ArrowLeft aria-hidden="true" />
            Sales invoices
          </Button>
        }
        description="Create a sales invoice using a confirmed purchase invoice and backend pricing."
        title="Create Sales Invoice"
      />

      <form className="space-y-6" noValidate onSubmit={submit}>
        <input {...register("applied_discount_percent")} type="hidden" />
        <input {...register("tax_amount")} type="hidden" />
        <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.15fr)_minmax(22rem,0.85fr)]">
          <div className="space-y-6">
            <Card className="border border-slate-200 shadow-none">
              <CardHeader>
                <CardTitle>Invoice details</CardTitle>
                <CardDescription>
                  The backend requires a confirmed purchase invoice, distributor, invoice number, and applied discount. The invoice date defaults to today.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-sm font-medium" htmlFor="sales-purchase-invoice">Confirmed purchase invoice</label>
                  <Controller
                    control={control}
                    name="purchase_invoice_id"
                    render={({ field }) => (
                      <Select
                        disabled={purchaseInvoicesQuery.isLoading}
                        onValueChange={(value) => {
                          const nextId = value === NO_VALUE ? "" : value ?? ""
                          if (nextId !== field.value) {
                            loadedPurchaseInvoiceId.current = ""
                            replace([])
                            setValue("series_id", "")
                          }
                          field.onChange(nextId)
                        }}
                        value={field.value || NO_VALUE}
                      >
                        <SelectTrigger aria-invalid={Boolean(errors.purchase_invoice_id)} className="w-full" id="sales-purchase-invoice">
                          <SelectValue placeholder="Select a confirmed purchase invoice" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value={NO_VALUE}>Select a purchase invoice</SelectItem>
                          {selectedPurchaseInvoice
                            && !purchaseInvoices.some((invoice) => invoice.id === selectedPurchaseInvoice.id)
                            && (
                              <SelectItem value={selectedPurchaseInvoice.id}>
                                {selectedPurchaseInvoice.invoice_number} · {formatInvoiceDate(selectedPurchaseInvoice.invoice_date)}
                              </SelectItem>
                            )}
                          {purchaseInvoices.map((invoice) => (
                            <SelectItem key={invoice.id} value={invoice.id}>
                              {invoice.invoice_number} · {formatInvoiceDate(invoice.invoice_date)} · {formatInvoiceMoney(invoice.total_amount)}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                  {errors.purchase_invoice_id?.message && (
                    <p className="text-sm text-destructive" role="alert">{errors.purchase_invoice_id.message}</p>
                  )}
                  {purchaseInvoicesQuery.hasNextPage && (
                    <Button
                      disabled={purchaseInvoicesQuery.isFetchingNextPage}
                      onClick={() => void purchaseInvoicesQuery.fetchNextPage()}
                      size="sm"
                      type="button"
                      variant="outline"
                    >
                      {purchaseInvoicesQuery.isFetchingNextPage ? "Loading..." : "Load more confirmed invoices"}
                    </Button>
                  )}
                  {purchaseInvoicesQuery.isError && (
                    <p className="text-sm text-destructive" role="alert">
                      Confirmed purchase invoices could not be loaded.
                      <Button className="ml-2" onClick={() => void purchaseInvoicesQuery.refetch()} size="sm" type="button" variant="outline">
                        Retry
                      </Button>
                    </p>
                  )}
                  {purchaseInvoiceQuery.isLoading && selectedPurchaseInvoiceId && (
                    <p className="text-sm text-muted-foreground" role="status">Loading selected invoice details...</p>
                  )}
                  {selectedPurchaseInvoice && selectedPurchaseInvoice.extraction_status !== "confirmed" && (
                    <p className="text-sm text-destructive" role="alert">
                      This purchase invoice is not confirmed and cannot be used to create a sales invoice.
                    </p>
                  )}
                  {purchaseInvoiceQuery.isError && (
                    <p className="text-sm text-destructive" role="alert">
                      The selected purchase invoice could not be loaded.
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-medium" htmlFor="sales-distributor">Distributor</label>
                  <Controller
                    control={control}
                    name="distributor_id"
                    render={({ field }) => (
                      <Select
                        disabled={distributorsQuery.isLoading}
                        onValueChange={(value) => field.onChange(value === NO_VALUE ? "" : value ?? "")}
                        value={field.value || NO_VALUE}
                      >
                        <SelectTrigger aria-invalid={Boolean(errors.distributor_id)} className="w-full" id="sales-distributor">
                          <SelectValue placeholder="Select a distributor" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value={NO_VALUE}>Select a distributor</SelectItem>
                          {distributors.map((distributor) => (
                            <SelectItem key={distributor.id} value={distributor.id}>{distributor.name}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                  {errors.distributor_id?.message && (
                    <p className="text-sm text-destructive" role="alert">{errors.distributor_id.message}</p>
                  )}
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
                  {distributorsQuery.isError && (
                    <p className="text-sm text-destructive" role="alert">Distributors could not be loaded.</p>
                  )}
                </div>

                {selectedPurchaseInvoice && (
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium" htmlFor="sales-series">Series (optional)</label>
                    <Controller
                      control={control}
                      name="series_id"
                      render={({ field }) => (
                        <Select
                          disabled={seriesQuery.isLoading}
                          onValueChange={(value) => field.onChange(value === NO_VALUE ? "" : value ?? "")}
                          value={field.value || NO_VALUE}
                        >
                          <SelectTrigger className="w-full" id="sales-series">
                            <SelectValue placeholder="No series selected" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value={NO_VALUE}>No series selected</SelectItem>
                            {series.map((item) => (
                              <SelectItem key={item.id} value={item.id}>{item.name}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      )}
                    />
                    {seriesQuery.hasNextPage && (
                      <Button
                        disabled={seriesQuery.isFetchingNextPage}
                        onClick={() => void seriesQuery.fetchNextPage()}
                        size="sm"
                        type="button"
                        variant="outline"
                      >
                        {seriesQuery.isFetchingNextPage ? "Loading..." : "Load more series"}
                      </Button>
                    )}
                    {seriesQuery.isError && (
                      <p className="text-sm text-amber-800" role="status">
                        Series could not be loaded. You can continue without selecting one.
                        <Button className="ml-2" onClick={() => void seriesQuery.refetch()} size="sm" type="button" variant="outline">
                          Retry
                        </Button>
                      </p>
                    )}
                  </div>
                )}

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium" htmlFor="sales-invoice-number">Sales invoice number</label>
                    <Input
                      {...register("invoice_number")}
                      aria-invalid={Boolean(errors.invoice_number)}
                      id="sales-invoice-number"
                      maxLength={100}
                    />
                    {errors.invoice_number?.message && (
                      <p className="text-sm text-destructive" role="alert">{errors.invoice_number.message}</p>
                    )}
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium" htmlFor="sales-invoice-date">Invoice date</label>
                    <Input
                      {...register("invoice_date")}
                      aria-invalid={Boolean(errors.invoice_date)}
                      id="sales-invoice-date"
                      type="date"
                    />
                    {errors.invoice_date?.message && (
                      <p className="text-sm text-destructive" role="alert">{errors.invoice_date.message}</p>
                    )}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-medium" htmlFor="sales-invoice-notes">Notes (optional)</label>
                  <textarea
                    {...register("notes")}
                    className="min-h-20 w-full rounded-lg border border-input bg-transparent px-3 py-2 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                    id="sales-invoice-notes"
                  />
                </div>
              </CardContent>
            </Card>

            <Card className="border border-slate-200 shadow-none">
              <CardHeader>
                <CardTitle>Sales invoice line items</CardTitle>
                <CardDescription>
                  Names, quantities, and MRP come from the confirmed purchase invoice. The backend allows invoice-wide and per-item discount percentages; it does not allow changing source quantities or rates here.
                </CardDescription>
              </CardHeader>
              <CardContent>
                {selectedPurchaseInvoice?.items.length ? (
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[44rem] text-sm">
                      <thead>
                        <tr className="border-b text-left text-muted-foreground">
                          <th className="px-2 py-2 font-medium">Book / item</th>
                          <th className="px-2 py-2 text-right font-medium">Qty</th>
                          <th className="px-2 py-2 text-right font-medium">MRP</th>
                          <th className="px-2 py-2 text-right font-medium">Item discount override (%)</th>
                        </tr>
                      </thead>
                      <tbody>
                        {fields.map((field, index) => {
                          const sourceItem = selectedPurchaseInvoice.items.find(
                            (item) => item.id === field.purchase_invoice_item_id
                          )
                          return (
                            <tr className="border-b last:border-0" key={field.id}>
                              <td className="px-2 py-3 font-medium">{sourceItem?.book_name ?? "—"}</td>
                              <td className="px-2 py-3 text-right tabular-nums">{sourceItem?.quantity ?? "—"}</td>
                              <td className="px-2 py-3 text-right tabular-nums">
                                {sourceItem ? formatInvoiceMoney(sourceItem.mrp) : "—"}
                              </td>
                              <td className="px-2 py-3">
                                <Input
                                  {...register(`items.${index}.discount_percent`)}
                                  aria-label={`Discount override for ${sourceItem?.book_name ?? "invoice item"}`}
                                  aria-invalid={Boolean(errors.items?.[index]?.discount_percent)}
                                  className="ml-auto max-w-40 text-right"
                                  max="100"
                                  min="0"
                                  placeholder="Use invoice rate"
                                  step="0.01"
                                  type="number"
                                />
                                {errors.items?.[index]?.discount_percent?.message && (
                                  <p className="mt-1 text-xs text-destructive" role="alert">
                                    {errors.items[index]?.discount_percent?.message}
                                  </p>
                                )}
                              </td>
                            </tr>
                          )
                        })}
                      </tbody>
                    </table>
                    {errors.items?.message && (
                      <p className="mt-2 text-sm text-destructive" role="alert">{errors.items.message}</p>
                    )}
                  </div>
                ) : purchaseInvoiceQuery.isLoading ? (
                  <p className="text-sm text-muted-foreground" role="status">Loading invoice items...</p>
                ) : (
                  <EmptyState
                    description="Select a confirmed purchase invoice with line items to continue."
                    title="No invoice items"
                  />
                )}
              </CardContent>
            </Card>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <Button render={<Link to="/invoices/sales" />} type="button" variant="outline">
                Cancel
              </Button>
              <Button
                disabled={
                  !isValid
                  || createInvoice.isPending
                  || selectedPurchaseInvoice?.extraction_status !== "confirmed"
                }
                type="submit"
              >
                {createInvoice.isPending && <LoaderCircle aria-hidden="true" className="animate-spin" />}
                {createInvoice.isPending ? "Creating invoice..." : "Create sales invoice"}
              </Button>
            </div>
          </div>

          <div className="space-y-4 xl:sticky xl:top-20">
            <GrossMarginPreviewCard
              appliedDiscountPercent={appliedDiscountPercent}
              hasItems={Boolean(selectedPurchaseInvoice?.items.length)}
              itemOverrides={previewOverrides}
              onAppliedDiscountPercentChange={(value) => setValue("applied_discount_percent", value, {
                shouldDirty: true,
                shouldValidate: true,
              })}
              onTaxAmountChange={(value) => setValue("tax_amount", value, {
                shouldDirty: true,
                shouldValidate: true,
              })}
              purchaseInvoiceId={
                selectedPurchaseInvoice?.extraction_status === "confirmed"
                  ? selectedPurchaseInvoice.id
                  : null
              }
              taxAmount={taxAmount}
            />
            {selectedPurchaseInvoice && (
              <Card className="border border-slate-200 shadow-none">
                <CardHeader>
                  <CardTitle className="text-base">Source purchase invoice</CardTitle>
                  <CardDescription>
                    {selectedPurchaseInvoice.invoice_number} · {formatInvoiceDate(selectedPurchaseInvoice.invoice_date)}
                  </CardDescription>
                </CardHeader>
                <CardContent className="pt-0 text-sm text-muted-foreground">
                  Pricing and totals are calculated by the FastAPI backend when you create the sales invoice.
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </form>
    </section>
  )
}
