import axios from "axios"
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { distributorQueryKeys } from "@/features/distributors/hooks/useDistributors"
import { publicationQueryKeys } from "@/features/publications/hooks/usePublications"
import {
  createSalesInvoice,
  downloadInvoicePdf,
  getPurchaseInvoiceById,
  getPurchaseInvoices,
  getSalesInvoiceById,
  getSalesInvoices,
} from "@/features/invoices/services/invoice.service"
import type {
  InvoiceExtractionStatus,
  SalesInvoiceCreatePayload,
} from "@/features/invoices/types/invoice.types"
import { invoiceQueryKeys } from "@/features/invoices/query-keys"

const INVOICE_PAGE_SIZE = 50

export interface PurchaseInvoiceFilters {
  publication_id?: string
  extraction_status?: InvoiceExtractionStatus
}

export interface SalesInvoiceFilters {
  distributor_id?: string
  purchase_invoice_id?: string
}

export function usePurchaseInvoices(filters: PurchaseInvoiceFilters = {}) {
  return useInfiniteQuery({
    queryKey: invoiceQueryKeys.purchaseLists(filters),
    initialPageParam: 0,
    queryFn: ({ pageParam }) => getPurchaseInvoices({
      ...filters,
      skip: pageParam,
      limit: INVOICE_PAGE_SIZE,
    }),
    getNextPageParam: (lastPage, allPages) =>
      lastPage.length === INVOICE_PAGE_SIZE
        ? allPages.length * INVOICE_PAGE_SIZE
        : undefined,
  })
}

export function useSalesInvoices(filters: SalesInvoiceFilters = {}) {
  return useInfiniteQuery({
    queryKey: invoiceQueryKeys.salesLists(filters),
    initialPageParam: 0,
    queryFn: ({ pageParam }) => getSalesInvoices({
      ...filters,
      skip: pageParam,
      limit: INVOICE_PAGE_SIZE,
    }),
    getNextPageParam: (lastPage, allPages) =>
      lastPage.length === INVOICE_PAGE_SIZE
        ? allPages.length * INVOICE_PAGE_SIZE
        : undefined,
  })
}

export function usePurchaseInvoiceById(invoiceId: string) {
  return useQuery({
    queryKey: invoiceQueryKeys.detail(invoiceId),
    queryFn: () => getPurchaseInvoiceById(invoiceId),
    enabled: invoiceId.length > 0,
  })
}

export function useSalesInvoiceById(invoiceId: string) {
  return useQuery({
    queryKey: invoiceQueryKeys.salesDetail(invoiceId),
    queryFn: () => getSalesInvoiceById(invoiceId),
    enabled: invoiceId.length > 0,
  })
}

function createErrorMessage(error: unknown) {
  if (axios.isAxiosError(error)) {
    if (error.response?.status === 409) {
      return "The purchase invoice must be confirmed and the sales invoice number must be unique."
    }
    if (error.response?.status === 404) {
      return "The selected purchase invoice, distributor, or series could not be found."
    }
    if (error.response?.status === 422) {
      return "Some invoice details were rejected. Check the values and try again."
    }
  }
  return "Unable to create the sales invoice. Please try again."
}

export function useCreateSalesInvoice() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: SalesInvoiceCreatePayload) => createSalesInvoice(payload),
    onSuccess: async (invoice) => {
      queryClient.setQueryData(invoiceQueryKeys.salesDetail(invoice.id), invoice)
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: invoiceQueryKeys.all }),
        queryClient.invalidateQueries({ queryKey: ["dashboard"] }),
        queryClient.invalidateQueries({ queryKey: ["reports"] }),
        queryClient.invalidateQueries({ queryKey: publicationQueryKeys.all }),
        queryClient.invalidateQueries({ queryKey: distributorQueryKeys.all }),
        queryClient.invalidateQueries({ queryKey: ["ledgers"] }),
      ])
      toast.success("Sales invoice created.")
    },
    onError: (error: unknown) => toast.error(createErrorMessage(error)),
  })
}

export function useDownloadInvoicePdf() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ type, invoiceId }: {
      type: "purchase" | "sales"
      invoiceId: string
    }) => downloadInvoicePdf(type, invoiceId),
    onSuccess: ({ blob, fileName }, variables) => {
      const objectUrl = URL.createObjectURL(blob)
      const anchor = document.createElement("a")
      anchor.href = objectUrl
      anchor.download = fileName
      anchor.click()
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000)
      if (variables.type === "sales") {
        void Promise.all([
          queryClient.invalidateQueries({ queryKey: invoiceQueryKeys.salesDetail(variables.invoiceId) }),
          queryClient.invalidateQueries({ queryKey: ["invoices", "sales"] }),
        ])
      }
      toast.success("Invoice PDF downloaded.")
    },
    onError: () => toast.error("Unable to download this invoice PDF. Please try again."),
  })
}
