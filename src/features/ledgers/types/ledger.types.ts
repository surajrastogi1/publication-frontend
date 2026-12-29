export type LedgerPartyType = "publication" | "distributor"

export interface LedgerEntry {
  id: string
  party_type: LedgerPartyType
  party_id: string
  transaction_type: string
  transaction_id: string
  debit: string | number
  credit: string | number
  running_balance: string | number
  transaction_date: string
  description: string | null
  created_at: string
}

export interface PartyLedgerSummary {
  party_type: LedgerPartyType
  party_id: string
  total_debit: string | number
  total_credit: string | number
  current_balance: string | number
  entries: LedgerEntry[]
}

export interface LedgerFilterParams {
  start_date?: string
  end_date?: string
}
