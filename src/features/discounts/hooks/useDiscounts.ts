import {
  useInfiniteQuery,
  useQuery,
} from "@tanstack/react-query"
import { getConfirmedPurchaseInvoices, previewDistributorPricing } from "@/features/discounts/services/discount.service"
import type { DiscountCalculationRequest } from "@/features/discounts/types/discount.types"

const INVOICE_PAGE_SIZE = 50

export const discountQueryKeys = {
  all: ["discounts"] as const,
  previews: () => [...discountQueryKeys.all, "preview"] as const,
  preview: (payload: DiscountCalculationRequest | null) =>
    [...discountQueryKeys.previews(), payload] as const,
  confirmedInvoices: ["invoices", "confirmed-options"] as const,
}

export function useConfirmedPurchaseInvoices() {
  return useInfiniteQuery({
    queryKey: discountQueryKeys.confirmedInvoices,
    initialPageParam: 0,
    queryFn: ({ pageParam }) => getConfirmedPurchaseInvoices({
      extraction_status: "confirmed",
      skip: pageParam,
      limit: INVOICE_PAGE_SIZE,
    }),
    getNextPageParam: (lastPage, allPages) =>
      lastPage.length === INVOICE_PAGE_SIZE
        ? allPages.length * INVOICE_PAGE_SIZE
        : undefined,
  })
}

export function usePricingPreview(payload: DiscountCalculationRequest | null) {
  return useQuery({
    queryKey: discountQueryKeys.preview(payload),
    queryFn: () => {
      if (!payload) {
        throw new Error("A valid pricing preview request is required.")
      }
      return previewDistributorPricing(payload)
    },
    enabled: payload !== null,
    staleTime: 15_000,
  })
}
