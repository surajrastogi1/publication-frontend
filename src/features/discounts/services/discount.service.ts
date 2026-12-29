import { api } from "@/lib/axios"
import type {
  ConfirmedPurchaseInvoiceOption,
  DiscountCalculationRequest,
  DiscountCalculationResponse,
} from "@/features/discounts/types/discount.types"

interface PurchaseInvoiceListParams {
  extraction_status: "confirmed"
  skip: number
  limit: number
}

export async function getConfirmedPurchaseInvoices(
  params: PurchaseInvoiceListParams
) {
  const { data } = await api.get<ConfirmedPurchaseInvoiceOption[]>("/purchase-invoices", {
    params,
  })
  return data
}

export async function previewDistributorPricing(
  payload: DiscountCalculationRequest
) {
  const { data } = await api.post<DiscountCalculationResponse>(
    "/sales-invoices/calculate",
    payload
  )
  return data
}
