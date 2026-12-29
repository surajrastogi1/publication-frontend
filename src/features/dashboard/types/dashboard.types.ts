export type DecimalValue = string | number

export interface DashboardSummary {
  start_date: string | null
  end_date: string | null
  total_purchases: DecimalValue
  total_sales: DecimalValue
  total_gross_margin: DecimalValue
  purchase_invoice_count: number
  sales_invoice_count: number
  total_receivables: DecimalValue
  total_payables: DecimalValue
  payments_received: DecimalValue
  payments_made: DecimalValue
}

export interface PurchaseInvoiceResponse {
  id: string
  publication_id: string
  extracted_publication_name?: string | null
  document_id: string | null
  invoice_number: string
  invoice_date: string | null
  subtotal: DecimalValue
  total_discount: DecimalValue
  tax_amount: DecimalValue
  total_amount: DecimalValue
  extraction_status: string
  notes: string | null
  created_at: string
  updated_at: string
  items: PurchaseInvoiceItemResponse[]
}

export interface PurchaseInvoiceItemResponse {
  id: string
  book_name: string
  isbn: string | null
  quantity: number
  mrp: DecimalValue
  discount_percent: DecimalValue
  net_unit_price: DecimalValue
  line_total: DecimalValue
}

export interface SalesInvoiceResponse {
  id: string
  purchase_invoice_id: string
  distributor_id: string
  series_id: string | null
  document_id: string | null
  invoice_number: string
  invoice_date: string
  applied_discount_percent: DecimalValue
  subtotal: DecimalValue
  tax_amount: DecimalValue
  total_amount: DecimalValue
  gross_margin: DecimalValue
  notes: string | null
  created_at: string
  updated_at: string
  items: SalesInvoiceItemResponse[]
}

export interface SalesInvoiceItemResponse {
  id: string
  book_name: string
  isbn: string | null
  quantity: number
  mrp: DecimalValue
  discount_percent: DecimalValue
  net_unit_price: DecimalValue
  line_total: DecimalValue
}

export interface MonthlyPurchaseSalesPoint {
  month: string
  purchases: DecimalValue
  sales: DecimalValue
}

export interface PendingBalances {
  receivables: DecimalValue
  payables: DecimalValue
}

export interface RecentInvoice {
  id: string
  invoiceNumber: string
  invoiceDate: string | null
  createdAt: string
  totalAmount: DecimalValue
  type: "purchase" | "sales"
  status: string | null
  href: string
}

export interface DashboardData {
  summary: DashboardSummary
  pendingBalances: PendingBalances
  recentInvoices: RecentInvoice[]
  monthlySeries: MonthlyPurchaseSalesPoint[]
  hasMonthlySeries: boolean
}

// The backend currently has no monthly-series endpoint; don't fabricate amounts.
export const MONTHLY_PURCHASE_SALES_FALLBACK: MonthlyPurchaseSalesPoint[] = []
