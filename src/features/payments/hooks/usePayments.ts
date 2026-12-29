import axios from "axios"
import { useInfiniteQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { distributorQueryKeys } from "@/features/distributors/hooks/useDistributors"
import { invoiceQueryKeys } from "@/features/invoices/query-keys"
import { ledgerQueryKeys } from "@/features/ledgers/hooks/useLedgers"
import { publicationQueryKeys } from "@/features/publications/hooks/usePublications"
import { createPayment, getPayments } from "@/features/payments/services/payment.service"
import type {
  PaymentCreatePayload,
  PaymentListParams,
} from "@/features/payments/types/payment.types"

const PAYMENT_PAGE_SIZE = 50

export const paymentQueryKeys = {
  all: ["payments"] as const,
  lists: () => [...paymentQueryKeys.all, "list"] as const,
  list: (filters: Omit<PaymentListParams, "skip" | "limit">) =>
    [...paymentQueryKeys.lists(), filters] as const,
}

export function usePayments(
  filters: Omit<PaymentListParams, "skip" | "limit"> = {}
) {
  return useInfiniteQuery({
    queryKey: paymentQueryKeys.list(filters),
    initialPageParam: 0,
    queryFn: ({ pageParam }) => getPayments({
      ...filters,
      skip: pageParam,
      limit: PAYMENT_PAGE_SIZE,
    }),
    getNextPageParam: (lastPage, allPages) =>
      lastPage.length === PAYMENT_PAGE_SIZE
        ? allPages.length * PAYMENT_PAGE_SIZE
        : undefined,
  })
}

function createPaymentErrorMessage(error: unknown) {
  if (axios.isAxiosError(error)) {
    if (error.response?.status === 404) {
      return "The selected publication or distributor could not be found."
    }
    if (error.response?.status === 422) {
      return "The payment details were rejected. Check the amount, date, and payment method."
    }
  }
  return "Unable to record this payment. Please try again."
}

export function useCreatePayment() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: PaymentCreatePayload) => createPayment(payload),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: paymentQueryKeys.all }),
        queryClient.invalidateQueries({ queryKey: ledgerQueryKeys.all }),
        queryClient.invalidateQueries({ queryKey: invoiceQueryKeys.all }),
        queryClient.invalidateQueries({ queryKey: distributorQueryKeys.all }),
        queryClient.invalidateQueries({ queryKey: publicationQueryKeys.all }),
        queryClient.invalidateQueries({ queryKey: ["dashboard"] }),
        queryClient.invalidateQueries({ queryKey: ["reports"] }),
      ])
      toast.success("Payment recorded and added to the party ledger.")
    },
    onError: (error: unknown) => toast.error(createPaymentErrorMessage(error)),
  })
}
