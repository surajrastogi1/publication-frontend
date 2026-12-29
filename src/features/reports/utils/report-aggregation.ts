import type { Payment } from "@/features/payments/types/payment.types"
import type { ReportFilters, ReportSnapshot, ReportViewData } from "@/features/reports/types/report.types"

const MONEY_PATTERN = /^(-?)(\d+)(?:\.(\d{1,2}))?$/

function toCents(value: string | number | null | undefined) {
  const match = MONEY_PATTERN.exec(String(value ?? "0").trim())
  if (!match) throw new Error("The backend returned an invalid monetary value in a report.")
  const whole = BigInt(match[2])
  const fraction = BigInt((match[3] ?? "").padEnd(2, "0") || "0")
  const cents = whole * 100n + fraction
  return match[1] ? -cents : cents
}

function fromCents(value: bigint) {
  const sign = value < 0n ? "-" : ""
  const absolute = value < 0n ? -value : value
  return `${sign}${absolute / 100n}.${String(absolute % 100n).padStart(2, "0")}`
}

function sumMoney(values: readonly (string | number)[]) {
  return fromCents(values.reduce((total, value) => total + toCents(value), 0n))
}

function addMoney(left: string | number, right: string | number) {
  return fromCents(toCents(left) + toCents(right))
}

function isInPeriod(date: string | null | undefined, filters: ReportFilters) {
  if (!date) return !filters.start_date && !filters.end_date
  return (!filters.start_date || date >= filters.start_date)
    && (!filters.end_date || date <= filters.end_date)
}

function dateLabel(month: string) {
  const [year, monthNumber] = month.split("-").map(Number)
  return new Date(year, monthNumber - 1, 1).toLocaleDateString("en-IN", {
    month: "short",
    year: "numeric",
  })
}

function paymentsByParty(payments: readonly Payment[], partyType: Payment["party_type"], filters: ReportFilters) {
  const totals = new Map<string, string>()
  for (const payment of payments) {
    if (payment.party_type !== partyType || !isInPeriod(payment.payment_date, filters)) continue
    totals.set(payment.party_id, addMoney(totals.get(payment.party_id) ?? "0.00", payment.amount))
  }
  return totals
}

export function buildReportViewData(
  snapshot: ReportSnapshot,
  filters: ReportFilters,
  partyNames: {
    publications?: ReadonlyMap<string, string>
  } = {}
): ReportViewData {
  const matchingSales = snapshot.salesInvoices.filter((invoice) =>
    isInPeriod(invoice.invoice_date, filters)
    && (!filters.series_id || invoice.series_id === filters.series_id)
  )
  const purchasesFromSeries = new Set(matchingSales.map((invoice) => invoice.purchase_invoice_id))
  const purchaseInvoices = snapshot.purchaseInvoices.filter((invoice) =>
    isInPeriod(invoice.invoice_date, filters)
    && (!filters.series_id || purchasesFromSeries.has(invoice.id))
  )
  const salesInvoices = matchingSales
  const distributorProfit = snapshot.profitByDistributor.filter((row) =>
    !filters.distributor_id || row.distributor_id === filters.distributor_id
  )
  const publicationBalances = new Map(snapshot.payables.map((row) => [row.party_id, row]))
  const distributorBalances = new Map(snapshot.receivables.map((row) => [row.party_id, row]))
  const publicationNames = new Map<string, string>(
    snapshot.payables.map((row) => [row.party_id, row.party_name])
  )
  for (const [id, name] of partyNames.publications ?? []) publicationNames.set(id, name)
  const paidByPublication = paymentsByParty(snapshot.payments, "publication", filters)
  const receivedByDistributor = paymentsByParty(snapshot.payments, "distributor", filters)

  const publicationGroups = new Map<string, {
    invoice_count: number
    purchases: (string | number)[]
    discounts: (string | number)[]
  }>()
  for (const invoice of purchaseInvoices) {
    const group = publicationGroups.get(invoice.publication_id) ?? {
      invoice_count: 0,
      purchases: [],
      discounts: [],
    }
    group.invoice_count += 1
    group.purchases.push(invoice.total_amount)
    group.discounts.push(invoice.total_discount)
    publicationGroups.set(invoice.publication_id, group)
  }

  const publications = [...publicationGroups.entries()].map(([publicationId, group]) => ({
    publication_id: publicationId,
    publication_name: publicationNames.get(publicationId) ?? publicationId,
    invoice_count: group.invoice_count,
    total_purchases: sumMoney(group.purchases),
    total_discounts: sumMoney(group.discounts),
    payments_made: paidByPublication.get(publicationId) ?? "0.00",
    current_payable: String(publicationBalances.get(publicationId)?.balance ?? "0.00"),
  })).sort((left, right) => {
    const difference = toCents(right.total_purchases) - toCents(left.total_purchases)
    return difference === 0n ? 0 : difference > 0n ? 1 : -1
  })

  const profitRows = filters.series_id
    ? [...new Set(salesInvoices.map((invoice) => invoice.distributor_id))].map((distributorId) => {
        const invoices = salesInvoices.filter((invoice) => invoice.distributor_id === distributorId)
        const fallback = distributorProfit.find((row) => row.distributor_id === distributorId)
        return {
          distributor_id: distributorId,
          distributor_name: fallback?.distributor_name ?? distributorBalances.get(distributorId)?.party_name ?? distributorId,
          invoice_count: invoices.length,
          total_sales: sumMoney(invoices.map((invoice) => invoice.total_amount)),
          total_margin: sumMoney(invoices.map((invoice) => invoice.gross_margin)),
        }
      })
    : distributorProfit
  const distributors = profitRows.map((row) => ({
    distributor_id: row.distributor_id,
    distributor_name: row.distributor_name,
    invoice_count: row.invoice_count,
    total_sales: String(row.total_sales),
    total_margin: String(row.total_margin),
    payments_received: receivedByDistributor.get(row.distributor_id) ?? "0.00",
    current_receivable: String(distributorBalances.get(row.distributor_id)?.balance ?? "0.00"),
  }))

  const monthGroups = new Map<string, {
    purchases: (string | number)[]
    sales: (string | number)[]
    margin: (string | number)[]
  }>()
  for (const invoice of purchaseInvoices) {
    if (!invoice.invoice_date) continue
    const month = invoice.invoice_date.slice(0, 7)
    const group = monthGroups.get(month) ?? { purchases: [], sales: [], margin: [] }
    group.purchases.push(invoice.total_amount)
    monthGroups.set(month, group)
  }
  for (const invoice of salesInvoices) {
    const month = invoice.invoice_date.slice(0, 7)
    const group = monthGroups.get(month) ?? { purchases: [], sales: [], margin: [] }
    group.sales.push(invoice.total_amount)
    group.margin.push(invoice.gross_margin)
    monthGroups.set(month, group)
  }

  const monthly = [...monthGroups.entries()]
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([month, values]) => ({
      month: dateLabel(month),
      purchases: sumMoney(values.purchases),
      sales: sumMoney(values.sales),
      margin: sumMoney(values.margin),
    }))

  const outstanding = snapshot.receivables
    .filter((row) => toCents(row.balance) > 0n)
    .filter((row) => !filters.distributor_id || row.party_id === filters.distributor_id)
    .sort((left, right) => {
      const difference = toCents(right.balance) - toCents(left.balance)
      return difference === 0n ? 0 : difference > 0n ? 1 : -1
    })

  return { monthly, publications, distributors, outstanding }
}

export function formatPercent(numerator: string | number, denominator: string | number) {
  const base = Number(denominator)
  if (!base) return "0.0%"
  return `${((Number(numerator) / base) * 100).toFixed(1)}%`
}

export function calculateNetPosition(receivables: string | number, payables: string | number) {
  return fromCents(toCents(receivables) - toCents(payables))
}

export function sumReportValues(values: readonly (string | number)[]) {
  return sumMoney(values)
}
