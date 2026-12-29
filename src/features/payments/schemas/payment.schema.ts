import { z } from "zod"
import type { LedgerPartyType } from "@/features/ledgers/types/ledger.types"
import type { PaymentCreatePayload, PaymentMethod } from "@/features/payments/types/payment.types"

export const paymentMethods = [
  "cash",
  "upi",
  "neft",
  "rtgs",
  "cheque",
  "bank_transfer",
] as const satisfies readonly PaymentMethod[]

const amountSchema = z.string()
  .trim()
  .regex(/^\d+(?:\.\d{1,2})?$/, "Enter an amount with up to 2 decimal places.")
  .refine((value) => {
    const match = /^(\d+)(?:\.(\d{1,2}))?$/.exec(value)
    if (!match) return false
    const paise = match[2] ?? ""
    return BigInt(match[1]) * 100n + BigInt(paise.padEnd(2, "0") || "0") > 0n
  }, "Payment amount must be greater than zero.")

function isValidIsoDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const date = new Date(`${value}T00:00:00.000Z`)
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
}

export const paymentSchema = z.object({
  party_type: z.enum(["publication", "distributor"]),
  party_id: z.uuid("Select a publication or distributor."),
  amount: amountSchema,
  payment_date: z.string().refine(isValidIsoDate, "Enter a valid payment date."),
  payment_method: z.union([z.enum(paymentMethods), z.literal("")]),
  reference_number: z.string().max(100, "Reference must be 100 characters or fewer."),
  notes: z.string(),
})

export type PaymentFormValues = z.infer<typeof paymentSchema>

export function toPaymentCreatePayload(values: PaymentFormValues): PaymentCreatePayload {
  const partyType: LedgerPartyType = values.party_type
  return {
    party_type: partyType,
    party_id: values.party_id,
    amount: values.amount.trim(),
    payment_date: values.payment_date,
    payment_method: values.payment_method || null,
    reference_number: values.reference_number.trim() || null,
    notes: values.notes.trim() || null,
  }
}
