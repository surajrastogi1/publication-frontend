import { useState } from "react"
import { useSearchParams } from "react-router-dom"
import { CreditCard, Plus, RefreshCw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/card"
import { EmptyState } from "@/components/common/EmptyState"
import { PageHeader } from "@/components/common/PageHeader"
import { SearchInput } from "@/components/common/SearchInput"
import { TableSkeleton } from "@/components/common/LoadingSkeleton"
import { Input } from "@/components/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/select"
import { useDistributors } from "@/features/distributors/hooks/useDistributors"
import { usePublications } from "@/features/publications/hooks/usePublications"
import { RecordPaymentDialog } from "@/features/payments/components/RecordPaymentDialog"
import { PaymentsTable } from "@/features/payments/components/PaymentsTable"
import { usePayments } from "@/features/payments/hooks/usePayments"
import { paymentMethods } from "@/features/payments/schemas/payment.schema"
import type { Payment } from "@/features/payments/types/payment.types"
import type { LedgerPartyType } from "@/features/ledgers/types/ledger.types"

const ALL_FILTER = "__all__"

interface PartyOption {
  id: string
  name: string
  party_type: LedgerPartyType
}

function validPartyType(value: string | null): LedgerPartyType | "" {
  return value === "distributor" || value === "publication" ? value : ""
}

export function PaymentsPage() {
  const [searchParams] = useSearchParams()
  const initialPartyType = validPartyType(searchParams.get("party_type"))
  const initialPartyId = initialPartyType ? searchParams.get("party_id") ?? "" : ""
  const [search, setSearch] = useState("")
  const [partyType, setPartyType] = useState<LedgerPartyType | "">(initialPartyType)
  const [partyId, setPartyId] = useState(initialPartyId)
  const [method, setMethod] = useState("")
  const [startDate, setStartDate] = useState("")
  const [endDate, setEndDate] = useState("")
  const [recordDialogOpen, setRecordDialogOpen] = useState(false)
  const distributorsQuery = useDistributors()
  const publicationsQuery = usePublications()
  const paymentQuery = usePayments({
    party_type: partyType || undefined,
    party_id: partyId || undefined,
  })
  const distributors = distributorsQuery.data?.pages.flatMap((page) => page) ?? []
  const publications = publicationsQuery.data?.pages.flatMap((page) => page) ?? []
  const partyOptions: PartyOption[] = [
    ...(partyType !== "publication"
      ? distributors.filter((party) => party.is_active).map((party) => ({
          id: party.id,
          name: party.name,
          party_type: "distributor" as const,
        }))
      : []),
    ...(partyType !== "distributor"
      ? publications.filter((party) => party.is_active).map((party) => ({
          id: party.id,
          name: party.name,
          party_type: "publication" as const,
        }))
      : []),
  ]
  const partyNames = new Map(partyOptions.map((party) => [
    party.id,
    `${party.name} (${party.party_type})`,
  ]))
  const allPayments = paymentQuery.data?.pages.flatMap((page) => page) ?? []
  const dateRangeError = Boolean(startDate && endDate && startDate > endDate)
  const filteredPayments = allPayments.filter((payment: Payment) => {
    const name = partyNames.get(payment.party_id) ?? ""
    const term = search.trim().toLocaleLowerCase()
    return (!term
      || payment.reference_number?.toLocaleLowerCase().includes(term)
      || payment.notes?.toLocaleLowerCase().includes(term)
      || name.toLocaleLowerCase().includes(term)
      || payment.party_id.toLocaleLowerCase().includes(term))
      && (!method || payment.payment_method === method)
      && (!startDate || payment.payment_date >= startDate)
      && (!endDate || payment.payment_date <= endDate)
  })
  return (
    <section className="space-y-6">
      <PageHeader
        actions={
          <Button onClick={() => setRecordDialogOpen(true)}>
            <Plus aria-hidden="true" />
            Record payment
          </Button>
        }
        description="Record and review party-level payments. Payments are not linked to individual invoices by the backend."
        title="Payments"
      />

      <Card className="border border-slate-200 shadow-none">
        <CardContent className="space-y-4 pt-5">
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            <div className="space-y-1.5">
              <label className="text-sm font-medium" htmlFor="payment-search">Search loaded payments</label>
              <SearchInput
                id="payment-search"
                onChange={(event) => setSearch(event.target.value)}
                onClear={() => setSearch("")}
                placeholder="Party, reference, or notes"
                value={search}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium" htmlFor="payment-party-type-filter">Party type</label>
              <Select
                onValueChange={(value) => {
                  const nextType = value === ALL_FILTER ? "" : validPartyType(value)
                  setPartyType(nextType)
                  setPartyId("")
                }}
                value={partyType || ALL_FILTER}
              >
                <SelectTrigger className="w-full" id="payment-party-type-filter">
                  <SelectValue placeholder="All parties" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={ALL_FILTER}>All parties</SelectItem>
                  <SelectItem value="distributor">Distributors</SelectItem>
                  <SelectItem value="publication">Publications</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium" htmlFor="payment-party-filter">Party</label>
              <Select
                onValueChange={(value) => {
                  const selected = partyOptions.find((party) => party.id === value)
                  if (value === ALL_FILTER || !selected) {
                    setPartyId("")
                    return
                  }
                  setPartyType(selected.party_type)
                  setPartyId(selected.id)
                }}
                value={partyId || ALL_FILTER}
              >
                <SelectTrigger className="w-full" id="payment-party-filter">
                  <SelectValue placeholder="All parties" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={ALL_FILTER}>All parties</SelectItem>
                  {partyOptions.map((party) => (
                    <SelectItem key={`${party.party_type}:${party.id}`} value={party.id}>
                      {party.name} · {party.party_type}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium" htmlFor="payment-method-filter">Payment method</label>
              <Select
                onValueChange={(value) => setMethod(value === ALL_FILTER ? "" : value ?? "")}
                value={method || ALL_FILTER}
              >
                <SelectTrigger className="w-full" id="payment-method-filter">
                  <SelectValue placeholder="All methods" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={ALL_FILTER}>All methods</SelectItem>
                  {paymentMethods.map((paymentMethod) => (
                    <SelectItem key={paymentMethod} value={paymentMethod}>
                      {paymentMethod.replaceAll("_", " ").toUpperCase()}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium" htmlFor="payment-start-date">From</label>
              <Input id="payment-start-date" onChange={(event) => setStartDate(event.target.value)} type="date" value={startDate} />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium" htmlFor="payment-end-date">To</label>
              <Input id="payment-end-date" onChange={(event) => setEndDate(event.target.value)} type="date" value={endDate} />
            </div>
          </div>
          {dateRangeError && (
            <p className="text-sm text-destructive" role="alert">The start date must be on or before the end date.</p>
          )}
          <p className="text-xs text-muted-foreground">
            The API filters by party type and party ID only. Search, method, and dates filter loaded pages in this view.
          </p>
          {(distributorsQuery.isError || publicationsQuery.isError) && (
            <p className="text-sm text-amber-800" role="status">
              Some party names are unavailable; party IDs are shown for those payments.
              <Button
                className="ml-2"
                onClick={() => void Promise.all([distributorsQuery.refetch(), publicationsQuery.refetch()])}
                size="sm"
                variant="outline"
              >
                Retry parties
              </Button>
            </p>
          )}
          <div className="flex flex-wrap gap-2">
            {partyType !== "publication" && distributorsQuery.hasNextPage && (
              <Button
                disabled={distributorsQuery.isFetchingNextPage}
                onClick={() => void distributorsQuery.fetchNextPage()}
                size="sm"
                type="button"
                variant="outline"
              >
                Load more distributors
              </Button>
            )}
            {partyType !== "distributor" && publicationsQuery.hasNextPage && (
              <Button
                disabled={publicationsQuery.isFetchingNextPage}
                onClick={() => void publicationsQuery.fetchNextPage()}
                size="sm"
                type="button"
                variant="outline"
              >
                Load more publications
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {paymentQuery.isLoading ? (
        <TableSkeleton rows={5} columns={6} />
      ) : paymentQuery.isError && allPayments.length === 0 ? (
        <EmptyState
          action={
            <Button onClick={() => void paymentQuery.refetch()} variant="outline">
              <RefreshCw aria-hidden="true" />
              Retry
            </Button>
          }
          description="Payments could not be loaded. Check your connection and retry."
          icon={CreditCard}
          title="Unable to load payments"
        />
      ) : dateRangeError ? null : (
        <>
          <PaymentsTable partyNames={partyNames} payments={filteredPayments} />
          {paymentQuery.isFetchNextPageError && (
            <p className="text-sm text-destructive" role="alert">
              More payments could not be loaded.
              <Button className="ml-2" onClick={() => void paymentQuery.fetchNextPage()} size="sm" variant="outline">
                Retry
              </Button>
            </p>
          )}
          {paymentQuery.hasNextPage && (
            <div className="flex justify-center">
              <Button
                disabled={paymentQuery.isFetchingNextPage}
                onClick={() => void paymentQuery.fetchNextPage()}
                variant="outline"
              >
                {paymentQuery.isFetchingNextPage ? "Loading..." : "Load more payments"}
              </Button>
            </div>
          )}
          {paymentQuery.isError && allPayments.length > 0 && (
            <p className="text-sm text-amber-800" role="status">
              Some payments could not be loaded; retrieved results are still shown.
            </p>
          )}
        </>
      )}

      {recordDialogOpen && (
        <RecordPaymentDialog
          distributorId={partyType === "distributor" && partyId ? partyId : undefined}
          onOpenChange={setRecordDialogOpen}
          open={recordDialogOpen}
          partyType={partyType || undefined}
          publicationId={partyType === "publication" && partyId ? partyId : undefined}
        />
      )}
    </section>
  )
}
