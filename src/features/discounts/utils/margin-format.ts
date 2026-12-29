import type { DiscountCalculationResponse } from "@/features/discounts/types/discount.types"

function decimalToCents(value: string | number) {
  const match = /^(\d+)(?:\.(\d{1,2}))?$/.exec(String(value))
  if (!match) return null
  return BigInt(match[1]) * 100n + BigInt((match[2] ?? "").padEnd(2, "0") || "0")
}

function ratioToBasisPoints(numerator: bigint, denominator: bigint) {
  if (denominator <= 0n) return null
  const negative = numerator < 0n
  const absoluteNumerator = negative ? -numerator : numerator
  const rounded = (absoluteNumerator * 10_000n + denominator / 2n) / denominator
  return negative ? -rounded : rounded
}

export function formatPercentBasisPoints(value: bigint | null) {
  if (value === null) return "—"
  const sign = value < 0n ? "-" : ""
  const absoluteValue = value < 0n ? -value : value
  return `${sign}${absoluteValue / 100n}.${(absoluteValue % 100n).toString().padStart(2, "0")}%`
}

export function getMarginBreakdown(response: DiscountCalculationResponse) {
  const purchaseTotalCents = decimalToCents(response.purchase_total)
  const saleValueCents = decimalToCents(response.subtotal)
  const saleTaxCents = decimalToCents(response.tax_amount)
  const saleTotalCents = decimalToCents(response.total_amount)
  const grossMarginCents = decimalToCents(response.gross_margin)

  if (
    purchaseTotalCents === null
    || saleValueCents === null
    || saleTaxCents === null
    || saleTotalCents === null
    || grossMarginCents === null
  ) {
    return null
  }

  let grossMrpCents = 0n
  for (const item of response.items) {
    const mrpCents = decimalToCents(item.mrp)
    if (mrpCents === null || !Number.isInteger(item.quantity) || item.quantity < 0) {
      return null
    }
    grossMrpCents += mrpCents * BigInt(item.quantity)
  }

  return {
    grossMrpCents,
    purchaseTotalCents,
    saleValueCents,
    saleTaxCents,
    saleTotalCents,
    grossMarginCents,
    effectivePurchaseDiscountBps: ratioToBasisPoints(
      grossMrpCents - purchaseTotalCents,
      grossMrpCents
    ),
    marginPercentBps: ratioToBasisPoints(grossMarginCents, saleValueCents),
  }
}
