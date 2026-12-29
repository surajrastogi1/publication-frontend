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

export type SalesInvoiceAmount = string | number

export interface SalesInvoiceItem {
  id: string
  book_name: string
  isbn: string | null
  quantity: number
  mrp: SalesInvoiceAmount
  discount_percent: SalesInvoiceAmount
  net_unit_price: SalesInvoiceAmount
  line_total: SalesInvoiceAmount
}

export interface SalesInvoiceItemDiscountOverride {
  purchase_invoice_item_id: string
  discount_percent: SalesInvoiceAmount
}

export interface SalesInvoice {
  id: string
  purchase_invoice_id: string
  distributor_id: string
  series_id: string | null
  document_id: string | null
  invoice_number: string
  invoice_date: string
  applied_discount_percent: SalesInvoiceAmount
  subtotal: SalesInvoiceAmount
  tax_amount: SalesInvoiceAmount
  total_amount: SalesInvoiceAmount
  gross_margin: SalesInvoiceAmount
  notes: string | null
  created_at: string
  updated_at: string
  items: SalesInvoiceItem[]
}

export interface SalesInvoiceCreatePayload {
  purchase_invoice_id: string
  distributor_id: string
  series_id?: string | null
  invoice_number: string
  invoice_date: string
  applied_discount_percent: SalesInvoiceAmount
  tax_amount?: SalesInvoiceAmount
  item_overrides?: SalesInvoiceItemDiscountOverride[]
  notes?: string | null
}

export interface InvoiceListParams {
  publication_id?: string
  extraction_status?: InvoiceExtractionStatus
  distributor_id?: string
  purchase_invoice_id?: string
  skip?: number
  limit?: number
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

export interface DownloadedInvoicePdf {
  blob: Blob
  fileName: string
}

export interface ExtractInvoiceRequest {
  document_id: string
  publication_id?: string
}

export interface RecentInvoiceUpload {
  document: InvoiceDocument
  invoice: PurchaseInvoice | null
}
