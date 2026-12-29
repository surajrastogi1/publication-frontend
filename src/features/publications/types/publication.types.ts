export interface Publication {
  id: string
  name: string
  contact_person: string | null
  phone: string | null
  email: string | null
  gstin: string | null
  address: string | null
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface PublicationCreate {
  name: string
  contact_person?: string | null
  phone?: string | null
  email?: string | null
  gstin?: string | null
  address?: string | null
}

export interface PublicationUpdate {
  name?: string | null
  contact_person?: string | null
  phone?: string | null
  email?: string | null
  gstin?: string | null
  address?: string | null
  is_active?: boolean | null
}

export interface PublicationSeries {
  id: string
  publication_id: string
  name: string
  description: string | null
  is_active: boolean
  created_at: string
  updated_at: string
}

export type PublicationAmount = string | number

export interface PublicationPurchaseInvoice {
  id: string
  publication_id: string
  invoice_number: string
  invoice_date: string | null
  total_amount: PublicationAmount
  extraction_status: string
  created_at: string
  updated_at: string
}

export interface PublicationListParams {
  include_inactive?: boolean
  search?: string
  skip?: number
  limit?: number
}
