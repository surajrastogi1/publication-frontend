import { api } from "@/lib/axios"
import type {
  ExtractInvoiceRequest,
  DownloadedInvoicePdf,
  InvoiceDocument,
  InvoiceListParams,
  InvoicePdfDownload,
  PurchaseInvoiceConfirmPayload,
  PurchaseInvoice,
  PurchaseInvoiceReviewUpdate,
  RecentInvoiceUpload,
  SalesInvoice,
  SalesInvoiceCreatePayload,
} from "@/features/invoices/types/invoice.types"

interface DocumentListParams {
  document_type: "purchase_pdf"
  skip: number
  limit: number
}

interface PurchaseInvoiceListParams extends InvoiceListParams {
  skip: number
  limit: number
}

type SalesInvoiceListParams = Pick<
  InvoiceListParams,
  "distributor_id" | "purchase_invoice_id" | "skip" | "limit"
>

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

export async function getPurchaseInvoices(params: PurchaseInvoiceListParams) {
  const { data } = await api.get<PurchaseInvoice[]>("/purchase-invoices", { params })
  return data
}

export async function getSalesInvoices(params: SalesInvoiceListParams) {
  const { data } = await api.get<SalesInvoice[]>("/sales-invoices", { params })
  return data
}

export async function getSalesInvoiceById(invoiceId: string) {
  const { data } = await api.get<SalesInvoice>(`/sales-invoices/${invoiceId}`)
  return data
}

export async function createSalesInvoice(payload: SalesInvoiceCreatePayload) {
  const { data } = await api.post<SalesInvoice>("/sales-invoices", payload)
  return data
}

export async function getInvoicePdfBlob(documentId: string): Promise<InvoicePdfDownload> {
  const [documentResponse, pdfResponse] = await Promise.all([
    api.get<InvoiceDocument>(`/documents/${documentId}`),
    api.get<Blob>(`/documents/${documentId}/download`, { responseType: "blob" }),
  ])

  return {
    document: documentResponse.data,
    blob: pdfResponse.data,
  }
}

function getPdfFileName(contentDisposition: string | undefined, fallback: string) {
  if (!contentDisposition) return fallback
  return /filename="?([^";]+)"?/i.exec(contentDisposition)?.[1] ?? fallback
}

export async function downloadInvoicePdf(
  type: "purchase" | "sales",
  invoiceId: string
): Promise<DownloadedInvoicePdf> {
  if (type === "purchase") {
    const invoice = await getPurchaseInvoiceById(invoiceId)
    if (!invoice.document_id) {
      throw new Error("This purchase invoice does not have an attached source PDF.")
    }
    const { blob, document } = await getInvoicePdfBlob(invoice.document_id)
    return { blob, fileName: document.file_name }
  }

  const { data, headers } = await api.get<Blob>(
    `/sales-invoices/${invoiceId}/pdf`,
    { responseType: "blob" }
  )
  return {
    blob: data,
    fileName: getPdfFileName(
      headers["content-disposition"],
      `sales_invoice_${invoiceId}.pdf`
    ),
  }
}

export async function updateExtractedInvoice(
  invoiceId: string,
  payload: PurchaseInvoiceReviewUpdate
) {
  const { data } = await api.patch<PurchaseInvoice>(
    `/purchase-invoices/${invoiceId}/review`,
    { ...payload, mark_confirmed: false }
  )
  return data
}

export async function confirmInvoice(
  invoiceId: string,
  payload: PurchaseInvoiceConfirmPayload
) {
  const { data } = await api.patch<PurchaseInvoice>(
    `/purchase-invoices/${invoiceId}/review`,
    payload
  )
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
