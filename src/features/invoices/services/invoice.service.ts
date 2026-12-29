import { api } from "@/lib/axios"
import type {
  ExtractInvoiceRequest,
  InvoiceDocument,
  PurchaseInvoice,
  RecentInvoiceUpload,
} from "@/features/invoices/types/invoice.types"

interface DocumentListParams {
  document_type: "purchase_pdf"
  skip: number
  limit: number
}

interface PurchaseInvoiceListParams {
  skip: number
  limit: number
}

export async function uploadInvoicePdf(
  formData: FormData,
  onUploadProgress?: (percentage: number) => void
) {
  const { data } = await api.post<InvoiceDocument>("/documents/upload", formData, {
    onUploadProgress: (event) => {
      if (event.total) {
        onUploadProgress?.(Math.min(100, Math.round((event.loaded / event.total) * 100)))
      }
    },
  })

  return data
}

export async function extractUploadedInvoice(payload: ExtractInvoiceRequest) {
  const { data } = await api.post<PurchaseInvoice>("/purchase-invoices/extract", payload)
  return data
}

export async function getPurchaseInvoiceById(invoiceId: string) {
  const { data } = await api.get<PurchaseInvoice>(`/purchase-invoices/${invoiceId}`)
  return data
}

export async function getRecentInvoiceUploads(): Promise<RecentInvoiceUpload[]> {
  const [documentsResponse, invoicesResponse] = await Promise.all([
    api.get<InvoiceDocument[]>("/documents", {
      params: {
        document_type: "purchase_pdf",
        skip: 0,
        limit: 10,
      } satisfies DocumentListParams,
    }),
    api.get<PurchaseInvoice[]>("/purchase-invoices", {
      params: {
        skip: 0,
        limit: 50,
      } satisfies PurchaseInvoiceListParams,
    }),
  ])

  const invoiceByDocumentId = new Map<string, PurchaseInvoice>()
  for (const invoice of invoicesResponse.data) {
    if (invoice.document_id && !invoiceByDocumentId.has(invoice.document_id)) {
      invoiceByDocumentId.set(invoice.document_id, invoice)
    }
  }

  return documentsResponse.data.map((document) => ({
    document,
    invoice: invoiceByDocumentId.get(document.id) ?? null,
  }))
}
