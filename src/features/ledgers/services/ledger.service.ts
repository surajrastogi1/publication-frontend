import { api } from "@/lib/axios"
import type {
  LedgerFilterParams,
  LedgerPartyType,
  PartyLedgerSummary,
} from "@/features/ledgers/types/ledger.types"

export async function getDistributorLedger(
  distributorId: string,
  params: LedgerFilterParams = {}
) {
  const { data } = await api.get<PartyLedgerSummary>(
    `/ledgers/distributors/${distributorId}`,
    { params }
  )
  return data
}

export async function getPublicationLedger(
  publicationId: string,
  params: LedgerFilterParams = {}
) {
  const { data } = await api.get<PartyLedgerSummary>(
    `/ledgers/publications/${publicationId}`,
    { params }
  )
  return data
}

export async function getPartyLedger(
  partyType: LedgerPartyType,
  partyId: string,
  params: LedgerFilterParams = {}
) {
  return partyType === "distributor"
    ? getDistributorLedger(partyId, params)
    : getPublicationLedger(partyId, params)
}
