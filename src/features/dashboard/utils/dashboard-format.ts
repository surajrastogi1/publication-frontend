import type { DecimalValue } from "@/features/dashboard/types/dashboard.types"

const inrFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
})

const countFormatter = new Intl.NumberFormat("en-IN")

export function formatINR(value: DecimalValue) {
  const amount = typeof value === "number" ? value : Number(value)
  return Number.isFinite(amount) ? inrFormatter.format(amount) : "—"
}

export function formatCount(value: number) {
  return countFormatter.format(value)
}

export function formatInvoiceDate(value: string | null) {
  if (!value) return "—"

  const date = new Date(/^\d{4}-\d{2}-\d{2}$/.test(value) ? `${value}T00:00:00` : value)
  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })
}
