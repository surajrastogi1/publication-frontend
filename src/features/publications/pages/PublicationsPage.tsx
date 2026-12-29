import { useState } from "react"
import { Plus, SearchX } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/card"
import { EmptyState } from "@/components/common/EmptyState"
import { PageHeader } from "@/components/common/PageHeader"
import { SearchInput } from "@/components/common/SearchInput"
import { TableSkeleton } from "@/components/common/LoadingSkeleton"
import { PublicationFormDialog } from "@/features/publications/components/PublicationFormDialog"
import { PublicationsTable } from "@/features/publications/components/PublicationsTable"
import {
  useCreatePublication,
  usePublications,
  useUpdatePublication,
} from "@/features/publications/hooks/usePublications"
import type { Publication } from "@/features/publications/types/publication.types"

function matchesSearch(publication: Publication, search: string) {
  const searchableFields = [
    publication.name,
    publication.contact_person,
    publication.phone,
    publication.email,
    publication.gstin,
    publication.address,
  ]

  return searchableFields.some((field) => field?.toLocaleLowerCase().includes(search))
}

export function PublicationsPage() {
  const [search, setSearch] = useState("")
  const [dialogOpen, setDialogOpen] = useState(false)
  const [publicationToEdit, setPublicationToEdit] = useState<Publication | null>(null)
  const publicationsQuery = usePublications()
  const createMutation = useCreatePublication()
  const updateMutation = useUpdatePublication()

  const publications = publicationsQuery.data?.pages.flatMap((page) => page) ?? []
  const normalizedSearch = search.trim().toLocaleLowerCase()
  const filteredPublications = normalizedSearch
    ? publications.filter((publication) => matchesSearch(publication, normalizedSearch))
    : publications

  const handleOpenCreate = () => {
    setPublicationToEdit(null)
    setDialogOpen(true)
  }

  const handleEdit = (publication: Publication) => {
    setPublicationToEdit(publication)
    setDialogOpen(true)
  }

  const handleSubmit = async (payload: Parameters<typeof createMutation.mutateAsync>[0]) => {
    if (publicationToEdit) {
      await updateMutation.mutateAsync({
        publicationId: publicationToEdit.id,
        payload,
      })
    } else {
      await createMutation.mutateAsync(payload)
    }
    setPublicationToEdit(null)
  }

  return (
    <section className="space-y-6">
      <PageHeader
        title="Publications"
        description="Manage publication contacts and billing details."
        actions={
          <Button onClick={handleOpenCreate}>
            <Plus aria-hidden="true" />
            Add publication
          </Button>
        }
      />

      <SearchInput
        className="w-full sm:max-w-sm"
        onChange={(event) => setSearch(event.target.value)}
        onClear={() => setSearch("")}
        placeholder="Search name, contact, phone, email, GSTIN, or address"
        value={search}
        aria-label="Search publications"
      />

      {publicationsQuery.isLoading ? (
        <Card className="border border-slate-200 shadow-none">
          <CardContent className="pt-4">
            <TableSkeleton rows={6} columns={7} />
          </CardContent>
        </Card>
      ) : publicationsQuery.isError && !publicationsQuery.data ? (
        <Card className="border border-slate-200 shadow-none">
          <CardContent className="pt-4">
            <EmptyState
              action={
                <Button onClick={() => void publicationsQuery.refetch()} variant="outline">
                  Retry
                </Button>
              }
              description="Publication records could not be loaded. Check your connection and retry."
              icon={SearchX}
              title="Unable to load publications"
            />
          </CardContent>
        </Card>
      ) : (
        <>
          {publicationsQuery.isFetchNextPageError && (
            <p className="text-sm text-destructive" role="alert">
              Could not load more publications. You can retry below.
            </p>
          )}
          <Card className="border border-slate-200 shadow-none">
            <PublicationsTable
              emptyState={
                <EmptyState
                  description={search
                    ? "No loaded publication records match this search."
                    : "Create a publication to start organizing invoices and series."}
                  icon={SearchX}
                  title={search ? "No matching publications" : "No publications yet"}
                />
              }
              onEdit={handleEdit}
              publications={filteredPublications}
            />
            {publicationsQuery.hasNextPage && (
              <CardContent className="flex justify-center border-t border-slate-100 py-4">
                <Button
                  disabled={publicationsQuery.isFetchingNextPage}
                  onClick={() => void publicationsQuery.fetchNextPage()}
                  variant="outline"
                >
                  {publicationsQuery.isFetchingNextPage
                    ? "Loading..."
                    : publicationsQuery.isFetchNextPageError
                      ? "Retry loading more"
                      : "Load more publications"}
                </Button>
              </CardContent>
            )}
          </Card>
        </>
      )}

      <PublicationFormDialog
        key={`${publicationToEdit?.id ?? "new"}-${dialogOpen}`}
        onOpenChange={(open) => {
          setDialogOpen(open)
          if (!open) setPublicationToEdit(null)
        }}
        onSubmit={handleSubmit}
        open={dialogOpen}
        publication={publicationToEdit}
      />
    </section>
  )
}
