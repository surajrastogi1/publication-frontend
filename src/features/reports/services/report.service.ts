import { api } from "@/lib/axios"
import type { Payment, PaymentListParams } from "@/features/payments/types/payment.types"
import type {
  InvoiceListParams,
  PurchaseInvoice,
  SalesInvoice,
} from "@/features/invoices/types/invoice.types"
import type {
  DashboardReport,
  DistributorProfitReportRow,
  PartyBalanceReportRow,
  ReportDateFilters,
  ReportFilters,
  ReportSnapshot,
} from "@/features/reports/types/report.types"

const REPORT_PAGE_SIZE = 200

async function getAllPages<T>(
  fetchPage: (skip: number) => Promise<T[]>
): Promise<T[]> {
  const records: T[] = []
  let skip = 0

  while (true) {
    const page = await fetchPage(skip)
    records.push(...page)
    if (page.length < REPORT_PAGE_SIZE) return records
    skip += page.length
  }
}

export async function getDashboardReport(
  filters: ReportDateFilters = {},
  signal?: AbortSignal
) {
  const { data } = await api.get<DashboardReport>("/reports/dashboard", {
    params: filters,
    signal,
  })
  return data
}

export async function getReceivables(signal?: AbortSignal) {
  const { data } = await api.get<PartyBalanceReportRow[]>("/reports/receivables", { signal })
  return data
}

export async function getPayables(signal?: AbortSignal) {
  const { data } = await api.get<PartyBalanceReportRow[]>("/reports/payables", { signal })
  return data
}

export async function getProfitByDistributor(
  filters: ReportDateFilters = {},
  signal?: AbortSignal
) {
  const { data } = await api.get<DistributorProfitReportRow[]>(
    "/reports/profit-by-distributor",
    { params: filters, signal }
  )
  return data
}

async function getConfirmedPurchases(publicationId: string | undefined, signal?: AbortSignal) {
  const params: Omit<InvoiceListParams, "skip" | "limit"> = {
    extraction_status: "confirmed",
    publication_id: publicationId,
  }
  return getAllPages((skip) => api.get<PurchaseInvoice[]>("/purchase-invoices", {
    params: { ...params, skip, limit: REPORT_PAGE_SIZE },
    signal,
  }).then((response) => response.data))
}

async function getSalesInvoices(distributorId: string | undefined, signal?: AbortSignal) {
  const params: Pick<InvoiceListParams, "distributor_id"> = { distributor_id: distributorId }
  return getAllPages((skip) => api.get<SalesInvoice[]>("/sales-invoices", {
    params: { ...params, skip, limit: REPORT_PAGE_SIZE },
    signal,
  }).then((response) => response.data))
}

async function getPayments(signal?: AbortSignal) {
  const params: Omit<PaymentListParams, "skip" | "limit"> = {}
  return getAllPages((skip) => api.get<Payment[]>("/payments", {
    params: { ...params, skip, limit: REPORT_PAGE_SIZE },
    signal,
  }).then((response) => response.data))
}

export async function getReportSnapshot(
  filters: ReportFilters,
  signal?: AbortSignal
): Promise<ReportSnapshot> {
  const dateFilters: ReportDateFilters = {
    start_date: filters.start_date,
    end_date: filters.end_date,
  }
  const [
    summary,
    receivables,
    payables,
    profitByDistributor,
    purchaseInvoices,
    salesInvoices,
    payments,
  ] = await Promise.all([
    getDashboardReport(dateFilters, signal),
    getReceivables(signal),
    getPayables(signal),
    getProfitByDistributor(dateFilters, signal),
    getConfirmedPurchases(filters.publication_id, signal),
    getSalesInvoices(filters.distributor_id, signal),
    getPayments(signal),
  ])

  return {
    summary,
    receivables,
    payables,
    profitByDistributor,
    purchaseInvoices,
    salesInvoices,
    payments,
  }
}
