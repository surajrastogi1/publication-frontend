import { formatCentsAsInr } from "@/features/invoices/utils/invoice-totals"

export function formatInvoiceMoney(value: string | number) {
  const match = /^(-?)(\d+)(?:\.(\d{1,2}))?$/.exec(String(value))
  if (!match) return "—"
  const cents = BigInt(match[2]) * 100n + BigInt((match[3] ?? "").padEnd(2, "0") || "0")
  return formatCentsAsInr(match[1] ? -cents : cents)
}

export function formatInvoiceDate(value: string | null) {
  if (!value) return "—"
  const date = new Date(/^\d{4}-\d{2}-\d{2}$/.test(value) ? `${value}T00:00:00` : value)
  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })
}

export function formatInvoiceStatus(status: string) {
  return status.replaceAll("_", " ")
}
