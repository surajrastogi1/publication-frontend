import { useMemo, useState } from "react"
import { Plus, SearchX } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/card"
import { EmptyState } from "@/components/common/EmptyState"
import { PageHeader } from "@/components/common/PageHeader"
import { SearchInput } from "@/components/common/SearchInput"
import { TableSkeleton } from "@/components/common/LoadingSkeleton"
import { DistributorFormDialog } from "@/features/distributors/components/DistributorFormDialog"
import { DistributorsTable } from "@/features/distributors/components/DistributorsTable"
import {
  useCreateDistributor,
  useDistributors,
  useUpdateDistributor,
} from "@/features/distributors/hooks/useDistributors"
import type { Distributor } from "@/features/distributors/types/distributor.types"

const EMPTY_DISTRIBUTOR_PAGES: Distributor[][] = []

function matchesSearch(distributor: Distributor, search: string) {
  const searchableFields = [
    distributor.name,
    distributor.business_name,
    distributor.phone,
    distributor.email,
    distributor.gstin,
    distributor.city,
    distributor.state,
    distributor.address,
  ]
  return searchableFields.some((field) => field?.toLocaleLowerCase().includes(search))
}

export function DistributorsPage() {
  const [search, setSearch] = useState("")
  const [dialogOpen, setDialogOpen] = useState(false)
  const [distributorToEdit, setDistributorToEdit] = useState<Distributor | null>(null)
  const distributorsQuery = useDistributors()
  const createMutation = useCreateDistributor()
  const updateMutation = useUpdateDistributor()

  const pages = distributorsQuery.data?.pages ?? EMPTY_DISTRIBUTOR_PAGES
  const normalizedSearch = search.trim().toLocaleLowerCase()
  const filteredDistributors = useMemo(
    () => {
      const records = pages.flatMap((page) => page)
      return normalizedSearch
        ? records.filter((distributor) => matchesSearch(distributor, normalizedSearch))
        : records
    },
    [pages, normalizedSearch]
  )

  const handleOpenCreate = () => {
    setDistributorToEdit(null)
    setDialogOpen(true)
  }

  const handleEdit = (distributor: Distributor) => {
    setDistributorToEdit(distributor)
    setDialogOpen(true)
  }

  const handleSubmit = async (payload: Parameters<typeof createMutation.mutateAsync>[0]) => {
    if (distributorToEdit) {
      await updateMutation.mutateAsync({
        distributorId: distributorToEdit.id,
        payload,
      })
    } else {
      await createMutation.mutateAsync(payload)
    }
    setDistributorToEdit(null)
  }

  return (
    <section className="space-y-6">
      <PageHeader
        title="Distributors"
        description="Manage distributor contact and business details."
        actions={
          <Button onClick={handleOpenCreate}>
            <Plus aria-hidden="true" />
            Add distributor
          </Button>
        }
      />

      <SearchInput
        aria-label="Search distributors"
        className="w-full sm:max-w-sm"
        onChange={(event) => setSearch(event.target.value)}
        onClear={() => setSearch("")}
        placeholder="Search name, business, phone, email, GSTIN, or address"
        value={search}
      />

      {distributorsQuery.isLoading ? (
        <Card className="border border-slate-200 shadow-none">
          <CardContent className="pt-4">
            <TableSkeleton rows={6} columns={6} />
          </CardContent>
        </Card>
      ) : distributorsQuery.isError && !distributorsQuery.data ? (
        <Card className="border border-slate-200 shadow-none">
          <CardContent className="pt-4">
            <EmptyState
              action={
                <Button onClick={() => void distributorsQuery.refetch()} variant="outline">
                  Retry
                </Button>
              }
              description="Distributor records could not be loaded. Check your connection and retry."
              icon={SearchX}
              title="Unable to load distributors"
            />
          </CardContent>
        </Card>
      ) : (
        <Card className="border border-slate-200 shadow-none">
          <DistributorsTable
            emptyState={
              <EmptyState
                action={search && distributorsQuery.hasNextPage ? (
                  <Button
                    disabled={distributorsQuery.isFetchingNextPage}
                    onClick={() => void distributorsQuery.fetchNextPage()}
                    variant="outline"
                  >
                    {distributorsQuery.isFetchingNextPage ? "Loading..." : "Load more to search"}
                  </Button>
                ) : undefined}
                description={search
                  ? "No currently loaded distributor records match this search. Load more records to search further."
                  : "Create a distributor to start tracking sales invoices and payments."}
                icon={SearchX}
                title={search ? "No matching distributors" : "No distributors yet"}
              />
            }
            onEdit={handleEdit}
            distributors={filteredDistributors}
          />
          {distributorsQuery.hasNextPage && (
            <CardContent className="flex justify-center border-t border-slate-100 py-4">
              <Button
                disabled={distributorsQuery.isFetchingNextPage}
                onClick={() => void distributorsQuery.fetchNextPage()}
                variant="outline"
              >
                {distributorsQuery.isFetchingNextPage
                  ? "Loading..."
                  : distributorsQuery.isFetchNextPageError
                    ? "Retry loading more"
                    : "Load more distributors"}
              </Button>
            </CardContent>
          )}
        </Card>
      )}

      <DistributorFormDialog
        key={`${distributorToEdit?.id ?? "new"}-${dialogOpen}`}
        onOpenChange={(open) => {
          setDialogOpen(open)
          if (!open) setDistributorToEdit(null)
        }}
        onSubmit={handleSubmit}
        open={dialogOpen}
        distributor={distributorToEdit}
      />
    </section>
  )
}
