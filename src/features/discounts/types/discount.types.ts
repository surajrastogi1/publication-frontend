export type DecimalValue = string | number

export interface ItemDiscountOverride {
  purchase_invoice_item_id: string
  discount_percent: DecimalValue
}

export interface DiscountCalculationRequest {
  purchase_invoice_id: string
  applied_discount_percent: DecimalValue
  tax_amount?: DecimalValue
  item_overrides?: ItemDiscountOverride[]
}

export interface CalculatedItemPreview {
  purchase_invoice_item_id: string
  book_name: string
  isbn: string | null
  quantity: number
  mrp: DecimalValue
  original_discount_percent: DecimalValue
  original_line_total: DecimalValue
  distributor_discount_percent: DecimalValue
  net_unit_price: DecimalValue
  line_total: DecimalValue
  line_margin: DecimalValue
}

export interface DiscountCalculationResponse {
  purchase_invoice_id: string
  applied_discount_percent: DecimalValue
  purchase_total: DecimalValue
  subtotal: DecimalValue
  tax_amount: DecimalValue
  total_amount: DecimalValue
  gross_margin: DecimalValue
  items: CalculatedItemPreview[]
}

export interface ConfirmedPurchaseInvoiceOption {
  id: string
  publication_id: string
  invoice_number: string
  invoice_date: string | null
  extraction_status: string
  items: Array<{ id: string; book_name: string }>
}
