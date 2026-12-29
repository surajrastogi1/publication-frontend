import { api } from "@/lib/axios"
import {
  MONTHLY_PURCHASE_SALES_FALLBACK,
  type DashboardData,
  type DashboardSummary,
  type PurchaseInvoiceResponse,
  type RecentInvoice,
  type SalesInvoiceResponse,
} from "@/features/dashboard/types/dashboard.types"

function toRecentPurchase(invoice: PurchaseInvoiceResponse): RecentInvoice {
  return {
    id: invoice.id,
    invoiceNumber: invoice.invoice_number,
    invoiceDate: invoice.invoice_date,
    createdAt: invoice.created_at,
    totalAmount: invoice.total_amount,
    type: "purchase",
    status: invoice.extraction_status,
    href: "/invoices/purchase",
  }
}

function toRecentSale(invoice: SalesInvoiceResponse): RecentInvoice {
  return {
    id: invoice.id,
    invoiceNumber: invoice.invoice_number,
    invoiceDate: invoice.invoice_date,
    createdAt: invoice.created_at,
    totalAmount: invoice.total_amount,
    type: "sales",
    status: null,
    href: "/invoices/sales",
  }
}

export async function getDashboardData(): Promise<DashboardData> {
  const [summaryResponse, purchasesResponse, salesResponse] = await Promise.all([
    api.get<DashboardSummary>("/reports/dashboard"),
    api.get<PurchaseInvoiceResponse[]>("/purchase-invoices", {
      params: { skip: 0, limit: 5 },
    }),
    api.get<SalesInvoiceResponse[]>("/sales-invoices", {
      params: { skip: 0, limit: 5 },
    }),
  ])

  const summary = summaryResponse.data
  const recentInvoices = [
    ...purchasesResponse.data.map(toRecentPurchase),
    ...salesResponse.data.map(toRecentSale),
  ]
    .sort((left, right) => Date.parse(right.createdAt) - Date.parse(left.createdAt))
    .slice(0, 8)

  return {
    summary,
    pendingBalances: {
      receivables: summary.total_receivables,
      payables: summary.total_payables,
    },
    recentInvoices,
    monthlySeries: MONTHLY_PURCHASE_SALES_FALLBACK,
    hasMonthlySeries: false,
  }
}
