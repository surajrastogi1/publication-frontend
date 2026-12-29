import { z } from "zod"
import type { DiscountCalculationRequest } from "@/features/discounts/types/discount.types"

export const discountPercentSchema = z.string()
  .trim()
  .regex(/^\d+(?:\.\d{1,2})?$/, "Enter a percentage from 0 to 100.")
  .refine((value) => Number(value) <= 100, "Discount cannot exceed 100%.")

export const taxAmountSchema = z.string()
  .trim()
  .regex(/^\d+(?:\.\d{1,2})?$/, "Enter a non-negative amount with up to 2 decimal places.")

export const discountPreviewSchema = z.object({
  purchase_invoice_id: z.uuid("Select a confirmed purchase invoice."),
  applied_discount_percent: discountPercentSchema,
  tax_amount: taxAmountSchema,
  item_overrides: z.array(z.object({
    purchase_invoice_item_id: z.uuid(),
    discount_percent: discountPercentSchema,
  })).default([]),
})

export type DiscountPreviewFormValues = z.infer<typeof discountPreviewSchema>

export function toDiscountCalculationRequest(
  values: DiscountPreviewFormValues
): DiscountCalculationRequest {
  return {
    purchase_invoice_id: values.purchase_invoice_id,
    applied_discount_percent: values.applied_discount_percent,
    tax_amount: values.tax_amount,
    item_overrides: values.item_overrides,
  }
}
