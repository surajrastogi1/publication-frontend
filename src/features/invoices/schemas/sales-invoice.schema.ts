import { z } from "zod"
import { discountPercentSchema, taxAmountSchema } from "@/features/discounts/schemas/discount.schema"
import type {
  SalesInvoiceCreatePayload,
} from "@/features/invoices/types/invoice.types"

const optionalItemDiscountSchema = z.string()
  .trim()
  .refine(
    (value) => value === "" || discountPercentSchema.safeParse(value).success,
    "Enter a discount from 0 to 100, or leave this field blank to use the invoice rate."
  )

function isValidIsoDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const date = new Date(`${value}T00:00:00.000Z`)
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
}

export const salesInvoiceSchema = z.object({
  purchase_invoice_id: z.uuid("Select a confirmed purchase invoice."),
  distributor_id: z.uuid("Select a distributor."),
  series_id: z.string(),
  invoice_number: z.string()
    .trim()
    .min(1, "Invoice number is required.")
    .max(100, "Invoice number must be 100 characters or fewer."),
  invoice_date: z.string()
    .refine(isValidIsoDate, "Enter a valid invoice date."),
  applied_discount_percent: discountPercentSchema,
  tax_amount: taxAmountSchema,
  notes: z.string(),
  items: z.array(z.object({
    purchase_invoice_item_id: z.uuid(),
    discount_percent: optionalItemDiscountSchema,
  })).min(1, "The confirmed purchase invoice must contain at least one item."),
})

export type SalesInvoiceFormValues = z.infer<typeof salesInvoiceSchema>

export function toSalesInvoiceCreatePayload(
  values: SalesInvoiceFormValues
): SalesInvoiceCreatePayload {
  return {
    purchase_invoice_id: values.purchase_invoice_id,
    distributor_id: values.distributor_id,
    ...(values.series_id ? { series_id: values.series_id } : {}),
    invoice_number: values.invoice_number.trim(),
    invoice_date: values.invoice_date,
    applied_discount_percent: values.applied_discount_percent,
    tax_amount: values.tax_amount,
    item_overrides: values.items.flatMap((item) =>
      item.discount_percent
        ? [{
            purchase_invoice_item_id: item.purchase_invoice_item_id,
            discount_percent: item.discount_percent,
          }]
        : []
    ),
    notes: values.notes.trim() || null,
  }
}
