export interface Distributor {
  id: string
  name: string
  business_name: string | null
  phone: string | null
  email: string | null
  gstin: string | null
  city: string | null
  state: string | null
  address: string | null
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface DistributorCreate {
  name: string
  business_name?: string | null
  phone?: string | null
  email?: string | null
  gstin?: string | null
  city?: string | null
  state?: string | null
  address?: string | null
}

export interface DistributorUpdate {
  name?: string | null
  business_name?: string | null
  phone?: string | null
  email?: string | null
  gstin?: string | null
  city?: string | null
  state?: string | null
  address?: string | null
  is_active?: boolean | null
}

export interface DistributorListParams {
  search?: string
  city?: string
  include_inactive?: boolean
  skip?: number
  limit?: number
}

export interface DistributorSeriesAssignment {
  id: string
  distributor_id: string
  series_id: string
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface Series {
  id: string
  publication_id: string
  name: string
  description: string | null
  is_active: boolean
  created_at: string
  updated_at: string
}

export type DistributorAmount = string | number

export interface DistributorSalesInvoice {
  id: string
  purchase_invoice_id: string
  distributor_id: string
  series_id: string | null
  document_id: string | null
  invoice_number: string
  invoice_date: string
  applied_discount_percent: DistributorAmount
  subtotal: DistributorAmount
  tax_amount: DistributorAmount
  total_amount: DistributorAmount
  gross_margin: DistributorAmount
  notes: string | null
  created_at: string
  updated_at: string
}

export interface DistributorPayment {
  id: string
  party_type: string
  party_id: string
  amount: DistributorAmount
  payment_date: string
  payment_method: string | null
  reference_number: string | null
  notes: string | null
  created_at: string
}

export interface DistributorLedgerEntry {
  id: string
  party_type: string
  party_id: string
  transaction_type: string
  transaction_id: string
  debit: DistributorAmount
  credit: DistributorAmount
  running_balance: DistributorAmount
  transaction_date: string
  description: string | null
  created_at: string
}

export interface DistributorLedger {
  party_type: "publication" | "distributor"
  party_id: string
  total_debit: DistributorAmount
  total_credit: DistributorAmount
  current_balance: DistributorAmount
  entries: DistributorLedgerEntry[]
}

export interface AssignedSeries {
  assignment: DistributorSeriesAssignment
  series: Series | null
}
