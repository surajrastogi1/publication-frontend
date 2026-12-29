import axios from "axios"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { discountQueryKeys } from "@/features/discounts/hooks/useDiscounts"
import { publicationQueryKeys } from "@/features/publications/hooks/usePublications"
import { invoiceQueryKeys, invoiceReviewQueryKeys } from "@/features/invoices/query-keys"
import {
  confirmInvoice,
  getInvoicePdfBlob,
  getPurchaseInvoiceById,
  updateExtractedInvoice,
} from "@/features/invoices/services/invoice.service"
import type {
  PurchaseInvoiceConfirmPayload,
  PurchaseInvoiceReviewUpdate,
} from "@/features/invoices/types/invoice.types"

function mutationErrorMessage(error: unknown, confirming: boolean) {
  if (axios.isAxiosError(error)) {
    if (error.response?.status === 409) {
      return "This invoice has already been confirmed and can no longer be edited."
    }
    if (error.response?.status === 404) {
      return "The invoice could not be found."
    }
    if (error.response?.status === 422) {
      return "Some invoice details were rejected. Check the highlighted values and try again."
    }
  }

  return confirming
    ? "Unable to confirm this invoice. Please try again."
    : "Unable to save invoice corrections. Please try again."
}

export function useInvoiceById(invoiceId: string) {
  return useQuery({
    queryKey: invoiceQueryKeys.detail(invoiceId),
    queryFn: () => getPurchaseInvoiceById(invoiceId),
    enabled: invoiceId.length > 0,
  })
}

export function useInvoicePdf(documentId: string | null) {
  return useQuery({
    queryKey: invoiceReviewQueryKeys.pdf(documentId ?? ""),
    queryFn: () => getInvoicePdfBlob(documentId ?? ""),
    enabled: Boolean(documentId),
  })
}

export function useUpdateExtractedInvoice() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ invoiceId, payload }: {
      invoiceId: string
      payload: PurchaseInvoiceReviewUpdate
    }) => updateExtractedInvoice(invoiceId, payload),
    onSuccess: async (invoice) => {
      queryClient.setQueryData(invoiceQueryKeys.detail(invoice.id), invoice)
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: invoiceQueryKeys.all }),
        queryClient.invalidateQueries({ queryKey: invoiceQueryKeys.recentUploads }),
        queryClient.invalidateQueries({ queryKey: ["dashboard"] }),
        queryClient.invalidateQueries({ queryKey: ["reports"] }),
        queryClient.invalidateQueries({ queryKey: discountQueryKeys.previews() }),
        queryClient.invalidateQueries({ queryKey: publicationQueryKeys.all }),
      ])
      toast.success("Invoice corrections saved. Its status is now reviewed.")
    },
    onError: (error: unknown) => toast.error(mutationErrorMessage(error, false)),
  })
}

export function useConfirmInvoice() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ invoiceId, payload }: {
      invoiceId: string
      payload: PurchaseInvoiceConfirmPayload
    }) => confirmInvoice(invoiceId, payload),
    onSuccess: async (invoice) => {
      queryClient.setQueryData(invoiceQueryKeys.detail(invoice.id), invoice)
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: invoiceQueryKeys.all }),
        queryClient.invalidateQueries({ queryKey: invoiceQueryKeys.recentUploads }),
        queryClient.invalidateQueries({ queryKey: ["dashboard"] }),
        queryClient.invalidateQueries({ queryKey: ["reports"] }),
        queryClient.invalidateQueries({ queryKey: discountQueryKeys.previews() }),
        queryClient.invalidateQueries({ queryKey: publicationQueryKeys.all }),
      ])
      toast.success("Purchase invoice confirmed. It can no longer be edited.")
    },
    onError: (error: unknown) => toast.error(mutationErrorMessage(error, true)),
  })
}
