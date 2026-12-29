const rupeeFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
})

export function formatFinancialAmount(value: string | number) {
  const match = /^(-?)(\d+)(?:\.(\d{1,2}))?$/.exec(String(value))
  if (!match) return "—"
  const rupees = BigInt(match[2])
  const paise = (match[3] ?? "").padEnd(2, "0")
  return `${match[1] ? "-" : ""}${rupeeFormatter.format(rupees)}.${paise}`
}

export function formatFinancialDate(value: string | null) {
  if (!value) return "—"
  const date = new Date(/^\d{4}-\d{2}-\d{2}$/.test(value) ? `${value}T00:00:00` : value)
  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })
}
