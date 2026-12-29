import { useMemo, useState } from "react"
import { useSearchParams } from "react-router-dom"
import { CreditCard, Printer, RefreshCw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/card"
import { EmptyState } from "@/components/common/EmptyState"
import { PageHeader } from "@/components/common/PageHeader"
import { TableSkeleton } from "@/components/common/LoadingSkeleton"
import { Input } from "@/components/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/select"
import { useDistributors } from "@/features/distributors/hooks/useDistributors"
import { LedgerSummaryCards } from "@/features/ledgers/components/LedgerSummaryCards"
import { LedgerTable } from "@/features/ledgers/components/LedgerTable"
import { useLedger } from "@/features/ledgers/hooks/useLedgers"
import type { LedgerPartyType } from "@/features/ledgers/types/ledger.types"
import { RecordPaymentDialog } from "@/features/payments/components/RecordPaymentDialog"
import { usePublications } from "@/features/publications/hooks/usePublications"

const NO_PARTY = "__no_party__"

function initialPartyType(value: string | null): LedgerPartyType {
  return value === "publication" ? "publication" : "distributor"
}

export function LedgersPage() {
  const [searchParams] = useSearchParams()
  const [partyType, setPartyType] = useState<LedgerPartyType>(
    () => initialPartyType(searchParams.get("party_type"))
  )
  const [partyId, setPartyId] = useState(searchParams.get("party_id") ?? "")
  const [startDate, setStartDate] = useState("")
  const [endDate, setEndDate] = useState("")
  const [paymentDialogOpen, setPaymentDialogOpen] = useState(false)
  const distributorsQuery = useDistributors()
  const publicationsQuery = usePublications()
  const distributorPages = distributorsQuery.data?.pages
  const publicationPages = publicationsQuery.data?.pages
  const distributors = useMemo(() => distributorPages?.flat() ?? [], [distributorPages])
  const publications = useMemo(() => publicationPages?.flat() ?? [], [publicationPages])
  const partyOptions = partyType === "distributor" ? distributors : publications
  const partyName = partyOptions.find((party) => party.id === partyId)?.name ?? partyId
  const dateRangeError = Boolean(startDate && endDate && startDate > endDate)
  const isDateFiltered = Boolean(startDate || endDate)
  const ledgerQuery = useLedger(
    partyType,
    partyId,
    {
      start_date: startDate || undefined,
      end_date: endDate || undefined,
    },
    !dateRangeError
  )
  const listQuery = partyType === "distributor" ? distributorsQuery : publicationsQuery

  const resetFilters = () => {
    setStartDate("")
    setEndDate("")
  }

  return (
    <section className="space-y-6">
      <PageHeader
        actions={
          <>
            <Button
              disabled={!partyId || !ledgerQuery.data}
              onClick={() => window.print()}
              type="button"
              variant="outline"
            >
              <Printer aria-hidden="true" />
              Print statement
            </Button>
            <Button
              disabled={!partyId}
              onClick={() => setPaymentDialogOpen(true)}
              type="button"
            >
              <CreditCard aria-hidden="true" />
              Record payment
            </Button>
          </>
        }
        description="View party ledger entries, debits, credits, and backend-calculated balances."
        title="Ledgers"
      />

      <Card className="border border-slate-200 shadow-none print:hidden">
        <CardContent className="space-y-4 pt-5">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Ledger party type">
            <Button
              aria-pressed={partyType === "distributor"}
              onClick={() => {
                setPartyType("distributor")
                setPartyId("")
              }}
              type="button"
              variant={partyType === "distributor" ? "default" : "outline"}
            >
              Distributors
            </Button>
            <Button
              aria-pressed={partyType === "publication"}
              onClick={() => {
                setPartyType("publication")
                setPartyId("")
              }}
              type="button"
              variant={partyType === "publication" ? "default" : "outline"}
            >
              Publications
            </Button>
          </div>

          <div className="grid gap-3 md:grid-cols-[minmax(15rem,1fr)_minmax(10rem,0.6fr)_minmax(10rem,0.6fr)_auto] md:items-end">
            <div className="space-y-1.5">
              <label className="text-sm font-medium" htmlFor="ledger-party">Party</label>
              <Select
                onValueChange={(value) => setPartyId(value === NO_PARTY ? "" : value ?? "")}
                value={partyId || NO_PARTY}
              >
                <SelectTrigger className="w-full" id="ledger-party">
                  <SelectValue placeholder={`Select a ${partyType}`} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={NO_PARTY}>Select a party</SelectItem>
                  {partyOptions.map((party) => (
                    <SelectItem key={party.id} value={party.id}>{party.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {listQuery.hasNextPage && (
                <Button
                  disabled={listQuery.isFetchingNextPage}
                  onClick={() => void listQuery.fetchNextPage()}
                  size="sm"
                  type="button"
                  variant="outline"
                >
                  {listQuery.isFetchingNextPage ? "Loading..." : `Load more ${partyType}s`}
                </Button>
              )}
              {listQuery.isError && (
                <p className="text-sm text-destructive" role="alert">
                  Party list could not be loaded.
                  <Button className="ml-2" onClick={() => void listQuery.refetch()} size="sm" type="button" variant="outline">
                    Retry
                  </Button>
                </p>
              )}
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium" htmlFor="ledger-start-date">From</label>
              <Input
                id="ledger-start-date"
                onChange={(event) => setStartDate(event.target.value)}
                type="date"
                value={startDate}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium" htmlFor="ledger-end-date">To</label>
              <Input
                id="ledger-end-date"
                onChange={(event) => setEndDate(event.target.value)}
                type="date"
                value={endDate}
              />
            </div>
            <Button onClick={resetFilters} type="button" variant="outline">Reset dates</Button>
          </div>

          {dateRangeError && (
            <p className="text-sm text-destructive" role="alert">The start date must be on or before the end date.</p>
          )}
          <p className="text-xs text-muted-foreground">
            Date filters use the backend start_date/end_date parameters. The API provides no opening balance or statement export endpoint; print is available.
          </p>
        </CardContent>
      </Card>

      {!partyId ? (
        <EmptyState
          description={`Select a ${partyType} to view its ledger.`}
          icon={CreditCard}
          title="Choose a party"
        />
      ) : dateRangeError ? null : ledgerQuery.isLoading ? (
        <TableSkeleton rows={5} columns={6} />
      ) : ledgerQuery.isError ? (
        <EmptyState
          action={
            <Button onClick={() => void ledgerQuery.refetch()} variant="outline">
              <RefreshCw aria-hidden="true" />
              Retry
            </Button>
          }
          description="The ledger could not be loaded. Check the selected party and date range, then retry."
          icon={CreditCard}
          title="Unable to load ledger"
        />
      ) : ledgerQuery.data ? (
        <div className="ledger-printable space-y-5">
          <div className="hidden print:block">
            <h2 className="text-xl font-semibold">Ledger statement</h2>
            <p className="text-sm">{partyType}: {partyName}</p>
            <p className="text-sm">
              {startDate || endDate
                ? `Period: ${startDate || "Beginning"} to ${endDate || "Current"}`
                : "Period: All recorded entries"}
            </p>
          </div>
          <LedgerSummaryCards
            isDateFiltered={isDateFiltered}
            partyType={partyType}
            summary={ledgerQuery.data}
          />
          {ledgerQuery.data.entries.length > 0 ? (
            <LedgerTable entries={ledgerQuery.data.entries} />
          ) : (
            <EmptyState
              description="No ledger entries exist for this party and date range."
              icon={CreditCard}
              title="No ledger activity"
            />
          )}
        </div>
      ) : null}

      {paymentDialogOpen && (
        <RecordPaymentDialog
          distributorId={partyType === "distributor" ? partyId : undefined}
          onOpenChange={setPaymentDialogOpen}
          open={paymentDialogOpen}
          publicationId={partyType === "publication" ? partyId : undefined}
        />
      )}
    </section>
  )
}
