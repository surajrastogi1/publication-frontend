import type { Payment } from "@/features/payments/types/payment.types"
import type {
  PurchaseInvoice,
  SalesInvoice,
} from "@/features/invoices/types/invoice.types"

export type ReportAmount = string | number

export interface ReportFilters {
  start_date?: string
  end_date?: string
  publication_id?: string
  distributor_id?: string
  series_id?: string
}

export type ReportDateFilters = Pick<ReportFilters, "start_date" | "end_date">

export interface DashboardReport {
  start_date: string | null
  end_date: string | null
  total_purchases: ReportAmount
  total_sales: ReportAmount
  total_gross_margin: ReportAmount
  purchase_invoice_count: number
  sales_invoice_count: number
  total_receivables: ReportAmount
  total_payables: ReportAmount
  payments_received: ReportAmount
  payments_made: ReportAmount
}

export interface PartyBalanceReportRow {
  party_id: string
  party_name: string
  total_debit: ReportAmount
  total_credit: ReportAmount
  balance: ReportAmount
}

export interface DistributorProfitReportRow {
  distributor_id: string
  distributor_name: string
  invoice_count: number
  total_sales: ReportAmount
  total_margin: ReportAmount
}

export interface ReportSnapshot {
  summary: DashboardReport
  receivables: PartyBalanceReportRow[]
  payables: PartyBalanceReportRow[]
  profitByDistributor: DistributorProfitReportRow[]
  purchaseInvoices: PurchaseInvoice[]
  salesInvoices: SalesInvoice[]
  payments: Payment[]
}

export interface MonthlyReportRow {
  month: string
  purchases: string
  sales: string
  margin: string
}

export interface PublicationReportRow {
  publication_id: string
  publication_name: string
  invoice_count: number
  total_purchases: string
  total_discounts: string
  payments_made: string
  current_payable: string
}

export interface DistributorReportRow {
  distributor_id: string
  distributor_name: string
  invoice_count: number
  total_sales: string
  total_margin: string
  payments_received: string
  current_receivable: string
}

export interface ReportViewData {
  monthly: MonthlyReportRow[]
  publications: PublicationReportRow[]
  distributors: DistributorReportRow[]
  outstanding: PartyBalanceReportRow[]
}
