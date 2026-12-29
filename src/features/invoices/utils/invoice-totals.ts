export interface InvoicePreviewLine {
  quantity: number
  mrp: string
  discount_percent: string
}

function decimalToMinorUnits(value: string) {
  const match = /^(\d+)(?:\.(\d{1,2}))?$/.exec(value.trim())
  if (!match) return null
  return BigInt(match[1]) * 100n + BigInt((match[2] ?? "").padEnd(2, "0") || "0")
}

function percentageToBasisPoints(value: string) {
  const match = /^(\d+)(?:\.(\d{1,2}))?$/.exec(value.trim())
  if (!match) return null
  return BigInt(match[1]) * 100n + BigInt((match[2] ?? "").padEnd(2, "0") || "0")
}

function divideRoundHalfUp(numerator: bigint, denominator: bigint) {
  return (numerator + denominator / 2n) / denominator
}

export function calculateInvoiceLineTotalCents(line: InvoicePreviewLine) {
  const mrpCents = decimalToMinorUnits(line.mrp)
  const discountBasisPoints = percentageToBasisPoints(line.discount_percent)
  if (
    mrpCents === null
    || discountBasisPoints === null
    || !Number.isInteger(line.quantity)
    || line.quantity < 1
    || discountBasisPoints > 10_000n
  ) {
    return null
  }

  const netUnitCents = divideRoundHalfUp(
    mrpCents * (10_000n - discountBasisPoints),
    10_000n
  )
  return netUnitCents * BigInt(line.quantity)
}

export function calculateInvoiceTotals(items: InvoicePreviewLine[], taxAmount: string) {
  let subtotal = 0n
  let lineTotals = 0n

  for (const item of items) {
    const mrpCents = decimalToMinorUnits(item.mrp)
    const lineTotal = calculateInvoiceLineTotalCents(item)
    if (mrpCents === null || lineTotal === null) continue
    subtotal += mrpCents * BigInt(item.quantity)
    lineTotals += lineTotal
  }

  const taxCents = decimalToMinorUnits(taxAmount) ?? 0n
  return {
    subtotal,
    discount: subtotal - lineTotals,
    tax: taxCents,
    total: lineTotals + taxCents,
  }
}

export function formatCentsAsInr(cents: bigint) {
  const isNegative = cents < 0n
  const absoluteCents = isNegative ? -cents : cents
  const rupees = absoluteCents / 100n
  const paise = (absoluteCents % 100n).toString().padStart(2, "0")
  const formattedRupees = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(rupees)

  return `${isNegative ? "-" : ""}${formattedRupees}.${paise}`
}
