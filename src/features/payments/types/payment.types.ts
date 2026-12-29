import type { LedgerPartyType } from "@/features/ledgers/types/ledger.types"

export type PaymentMethod =
  | "cash"
  | "upi"
  | "neft"
  | "rtgs"
  | "cheque"
  | "bank_transfer"

export interface Payment {
  id: string
  party_type: LedgerPartyType
  party_id: string
  amount: string | number
  payment_date: string
  payment_method: PaymentMethod | null
  reference_number: string | null
  notes: string | null
  created_at: string
}

export interface PaymentCreatePayload {
  party_type: LedgerPartyType
  party_id: string
  amount: string
  payment_date: string
  payment_method?: PaymentMethod | null
  reference_number?: string | null
  notes?: string | null
}

export interface PaymentListParams {
  party_type?: LedgerPartyType
  party_id?: string
  skip?: number
  limit?: number
}
