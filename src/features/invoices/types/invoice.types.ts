export type DocumentType = "purchase_pdf" | "sales_pdf"

export type InvoiceExtractionStatus =
  | "pending"
  | "extracted"
  | "reviewed"
  | "confirmed"
  | "failed"

export interface InvoiceDocument {
  id: string
  file_name: string
  storage_path: string
  mime_type: string
  file_size_bytes: number | null
  document_type: DocumentType
  created_at: string
  updated_at: string
}

export interface PurchaseInvoiceItem {
  id: string
  book_name: string
  isbn: string | null
  quantity: number
  mrp: string | number
  discount_percent: string | number
  net_unit_price: string | number
  line_total: string | number
}

export interface PurchaseInvoiceItemInput {
  book_name: string
  isbn?: string | null
  quantity: number
  mrp: string
  discount_percent?: string
  net_unit_price?: string | null
  line_total?: string | null
}

export interface PurchaseInvoice {
  id: string
  publication_id: string
  extracted_publication_name: string | null
  document_id: string | null
  invoice_number: string
  invoice_date: string | null
  subtotal: string | number
  total_discount: string | number
  tax_amount: string | number
  total_amount: string | number
  extraction_status: InvoiceExtractionStatus
  notes: string | null
  created_at: string
  updated_at: string
  items: PurchaseInvoiceItem[]
}

export interface PurchaseInvoiceReviewUpdate {
  invoice_number?: string | null
  invoice_date?: string | null
  tax_amount?: string | null
  notes?: string | null
  mark_confirmed?: boolean
  items?: PurchaseInvoiceItemInput[] | null
}

export type PurchaseInvoiceConfirmPayload =
  Omit<PurchaseInvoiceReviewUpdate, "mark_confirmed"> & {
    mark_confirmed: true
  }

export interface InvoicePdfDownload {
  blob: Blob
  document: InvoiceDocument
}

export interface ExtractInvoiceRequest {
  document_id: string
  publication_id?: string
}

export interface RecentInvoiceUpload {
  document: InvoiceDocument
  invoice: PurchaseInvoice | null
}
