import { z } from "zod"
import type {
  PurchaseInvoiceConfirmPayload,
  PurchaseInvoice,
  PurchaseInvoiceReviewUpdate,
} from "@/features/invoices/types/invoice.types"

const decimalAmountSchema = z.string()
  .trim()
  .regex(/^\d+(?:\.\d{1,2})?$/, "Enter an amount with up to 2 decimal places.")

const discountPercentSchema = z.string()
  .trim()
  .regex(/^\d+(?:\.\d{1,2})?$/, "Enter a discount with up to 2 decimal places.")
  .refine((value) => Number(value) <= 100, "Discount cannot exceed 100%.")

function isValidIsoDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const date = new Date(`${value}T00:00:00.000Z`)
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
}

const invoiceDateSchema = z.string()
  .refine((value) => value === "" || isValidIsoDate(value), {
    message: "Enter a valid invoice date.",
  })

export const invoiceReviewSchema = z.object({
  invoice_number: z.string()
    .trim()
    .min(1, "Invoice number is required.")
    .max(100, "Invoice number must be 100 characters or fewer."),
  invoice_date: invoiceDateSchema,
  tax_amount: decimalAmountSchema,
  notes: z.string(),
  items: z.array(z.object({
    book_name: z.string()
      .trim()
      .min(1, "Book or item name is required.")
      .max(255, "Book or item name must be 255 characters or fewer."),
    isbn: z.string().max(32, "ISBN must be 32 characters or fewer."),
    quantity: z.number()
      .int("Quantity must be a whole number.")
      .gt(0, "Quantity must be greater than zero."),
    mrp: decimalAmountSchema,
    discount_percent: discountPercentSchema,
  })).min(1, "Add at least one invoice line item."),
})

export type InvoiceReviewFormValues = z.infer<typeof invoiceReviewSchema>

export function toInvoiceReviewValues(invoice: PurchaseInvoice): InvoiceReviewFormValues {
  return {
    invoice_number: invoice.invoice_number,
    invoice_date: invoice.invoice_date ?? "",
    tax_amount: String(invoice.tax_amount),
    notes: invoice.notes ?? "",
    items: invoice.items.map((item) => ({
      book_name: item.book_name,
      isbn: item.isbn ?? "",
      quantity: item.quantity,
      mrp: String(item.mrp),
      discount_percent: String(item.discount_percent),
    })),
  }
}

export function toInvoiceReviewPayload(
  values: InvoiceReviewFormValues,
  markConfirmed: boolean,
  currentInvoice: PurchaseInvoice
): PurchaseInvoiceReviewUpdate {
  return {
    invoice_number: values.invoice_number.trim(),
    invoice_date: values.invoice_date || currentInvoice.invoice_date,
    tax_amount: values.tax_amount,
    notes: values.notes.trim() || currentInvoice.notes,
    mark_confirmed: markConfirmed,
    items: values.items.map((item) => ({
      book_name: item.book_name.trim(),
      isbn: item.isbn.trim() || null,
      quantity: item.quantity,
      mrp: item.mrp,
      discount_percent: item.discount_percent,
    })),
  }
}

export function toInvoiceConfirmPayload(
  values: InvoiceReviewFormValues,
  currentInvoice: PurchaseInvoice
): PurchaseInvoiceConfirmPayload {
  return {
    ...toInvoiceReviewPayload(values, false, currentInvoice),
    mark_confirmed: true,
  }
}
