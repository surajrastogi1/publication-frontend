import { useQuery } from "@tanstack/react-query"
import { getPartyLedger } from "@/features/ledgers/services/ledger.service"
import type {
  LedgerFilterParams,
  LedgerPartyType,
} from "@/features/ledgers/types/ledger.types"

export const ledgerQueryKeys = {
  all: ["ledgers"] as const,
  party: (partyType: LedgerPartyType, partyId: string, filters: LedgerFilterParams) =>
    [...ledgerQueryKeys.all, partyType, partyId, filters] as const,
}

export function useLedger(
  partyType: LedgerPartyType,
  partyId: string,
  filters: LedgerFilterParams = {},
  enabled = true
) {
  return useQuery({
    queryKey: ledgerQueryKeys.party(partyType, partyId, filters),
    queryFn: () => getPartyLedger(partyType, partyId, filters),
    enabled: enabled && partyId.length > 0,
  })
}
