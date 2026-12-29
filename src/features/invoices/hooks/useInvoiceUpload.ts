import axios from "axios"
import { useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { publicationQueryKeys } from "@/features/publications/hooks/usePublications"
import { invoiceQueryKeys } from "@/features/invoices/query-keys"
import {
  extractUploadedInvoice,
  getRecentInvoiceUploads,
  uploadInvoicePdf,
} from "@/features/invoices/services/invoice.service"
import type { ExtractInvoiceRequest } from "@/features/invoices/types/invoice.types"

function uploadErrorMessage(error: unknown) {
  if (axios.isAxiosError(error)) {
    if (error.response?.status === 400) {
      return "The selected file is not a valid PDF. Choose a valid invoice PDF."
    }
    if (error.response?.status === 413) {
      return "The PDF is larger than the backend upload limit."
    }
  }

  return "Unable to upload the invoice PDF. Check your connection and try again."
}

function extractionErrorMessage(error: unknown) {
  if (axios.isAxiosError(error)) {
    if (error.response?.status === 400) {
      return "Could not match the publication from this PDF. Select a publication and retry extraction."
    }
    if (error.response?.status === 404) {
      return "The uploaded PDF could not be found. Please upload it again."
    }
  }

  return "The PDF was uploaded, but invoice extraction failed. You can retry extraction without uploading it again."
}

export function useInvoiceUpload() {
  const queryClient = useQueryClient()
  const [uploadProgress, setUploadProgress] = useState(0)

  const uploadMutation = useMutation({
    mutationFn: (formData: FormData) => {
      setUploadProgress(0)
      return uploadInvoicePdf(formData, setUploadProgress)
    },
    onSuccess: async () => {
      setUploadProgress(100)
      await queryClient.invalidateQueries({ queryKey: invoiceQueryKeys.recentUploads })
    },
    onError: (error: unknown) => {
      setUploadProgress(0)
      toast.error(uploadErrorMessage(error))
    },
  })

  const extractMutation = useMutation({
    mutationFn: (payload: ExtractInvoiceRequest) => extractUploadedInvoice(payload),
    onSuccess: async (invoice) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: invoiceQueryKeys.all }),
        queryClient.invalidateQueries({ queryKey: invoiceQueryKeys.recentUploads }),
        queryClient.invalidateQueries({ queryKey: ["dashboard"] }),
        queryClient.invalidateQueries({ queryKey: publicationQueryKeys.all }),
      ])

      toast.success(
        invoice.extraction_status === "failed"
          ? "Invoice created. Extraction needs manual review."
          : "Invoice extracted. It is ready for review."
      )
    },
    onError: (error: unknown) => toast.error(extractionErrorMessage(error)),
  })

  return {
    uploadProgress,
    uploadMutation,
    extractMutation,
  }
}

export function useRecentInvoiceUploads() {
  return useQuery({
    queryKey: invoiceQueryKeys.recentUploads,
    queryFn: getRecentInvoiceUploads,
    staleTime: 30_000,
  })
}
