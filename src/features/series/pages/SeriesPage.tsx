import { useState } from "react"
import { useSearchParams } from "react-router-dom"
import { Plus, SearchX } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/card"
import { EmptyState } from "@/components/common/EmptyState"
import { PageHeader } from "@/components/common/PageHeader"
import { SearchInput } from "@/components/common/SearchInput"
import { TableSkeleton } from "@/components/common/LoadingSkeleton"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/select"
import { usePublications } from "@/features/publications/hooks/usePublications"
import { useCreateSeries, useSeries, useUpdateSeries } from "@/features/series/hooks/useSeries"
import { SeriesFormDialog } from "@/features/series/components/SeriesFormDialog"
import { SeriesTable } from "@/features/series/components/SeriesTable"
import type { Series } from "@/features/series/types/series.types"

export function SeriesPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [search, setSearch] = useState("")
  const publicationFilter = searchParams.get("publication_id") ?? ""
  const [dialogOpen, setDialogOpen] = useState(false)
  const [seriesToEdit, setSeriesToEdit] = useState<Series | null>(null)
  const publicationsQuery = usePublications()
  const seriesQuery = useSeries(search, publicationFilter)
  const createMutation = useCreateSeries()
  const updateMutation = useUpdateSeries()
  const publicationPages = publicationsQuery.data?.pages ?? []
  const publications = publicationPages.flatMap((page) => page)
  const publicationNames = new Map(publications.map((publication) => [publication.id, publication.name]))
  const series = seriesQuery.data?.pages.flatMap((page) => page) ?? []

  const handleOpenCreate = () => {
    setSeriesToEdit(null)
    setDialogOpen(true)
  }

  const handleEdit = (item: Series) => {
    setSeriesToEdit(item)
    setDialogOpen(true)
  }

  const handleSubmit = async (payload: Parameters<typeof createMutation.mutateAsync>[0], item?: Series) => {
    if (item) {
      await updateMutation.mutateAsync({
        seriesId: item.id,
        payload: { name: payload.name, description: payload.description },
      })
    } else {
      await createMutation.mutateAsync(payload)
    }
    setSeriesToEdit(null)
  }

  const handlePublicationFilter = (value: string | null) => {
    const nextParams = new URLSearchParams(searchParams)
    if (value && value !== "all") nextParams.set("publication_id", value)
    else nextParams.delete("publication_id")
    setSearchParams(nextParams, { replace: true })
  }

  return (
    <section className="space-y-6">
      <PageHeader
        title="Series"
        description="Organize book series under publications and assign them to distributors."
        actions={
          <Button onClick={handleOpenCreate}>
            <Plus aria-hidden="true" />
            Add series
          </Button>
        }
      />

      <div className="flex flex-col gap-3 sm:flex-row">
        <SearchInput
          aria-label="Search series"
          className="w-full sm:max-w-sm"
          onChange={(event) => setSearch(event.target.value)}
          onClear={() => setSearch("")}
          placeholder="Search series name"
          value={search}
        />
        <Select onValueChange={handlePublicationFilter} value={publicationFilter || "all"}>
          <SelectTrigger aria-label="Filter series by publication" className="w-full sm:w-64">
            <SelectValue placeholder="All publications" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All publications</SelectItem>
            {publications.map((publication) => (
              <SelectItem key={publication.id} value={publication.id}>
                {publication.name}{!publication.is_active ? " (inactive)" : ""}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {publicationsQuery.hasNextPage && (
          <Button
            disabled={publicationsQuery.isFetchingNextPage}
            onClick={() => void publicationsQuery.fetchNextPage()}
            variant="outline"
          >
            {publicationsQuery.isFetchingNextPage ? "Loading..." : "More publications"}
          </Button>
        )}
      </div>

      {seriesQuery.isLoading ? (
        <Card className="border border-slate-200 shadow-none">
          <CardContent className="pt-4">
            <TableSkeleton rows={6} columns={4} />
          </CardContent>
        </Card>
      ) : seriesQuery.isError && !seriesQuery.data ? (
        <Card className="border border-slate-200 shadow-none">
          <CardContent className="pt-4">
            <EmptyState
              action={
                <Button onClick={() => void seriesQuery.refetch()} variant="outline">
                  Retry
                </Button>
              }
              description="Series records could not be loaded. Check your connection and retry."
              icon={SearchX}
              title="Unable to load series"
            />
          </CardContent>
        </Card>
      ) : (
        <>
          {seriesQuery.isFetchNextPageError && (
            <p className="text-sm text-destructive" role="alert">
              Could not load more series. Retry using the button below.
            </p>
          )}
          <Card className="border border-slate-200 shadow-none">
            <SeriesTable
              emptyState={
                <EmptyState
                  description={search || publicationFilter
                    ? "No series match the selected filters."
                    : "Create a series and link it to a publication to begin organizing titles."}
                  icon={SearchX}
                  title={search || publicationFilter ? "No matching series" : "No series found"}
                />
              }
              onEdit={handleEdit}
              publicationNames={publicationNames}
              series={series}
            />
            {seriesQuery.hasNextPage && (
              <CardContent className="flex justify-center border-t border-slate-100 py-4">
                <Button
                  disabled={seriesQuery.isFetchingNextPage}
                  onClick={() => void seriesQuery.fetchNextPage()}
                  variant="outline"
                >
                  {seriesQuery.isFetchingNextPage
                    ? "Loading..."
                    : seriesQuery.isFetchNextPageError
                      ? "Retry loading more"
                      : "Load more series"}
                </Button>
              </CardContent>
            )}
          </Card>
        </>
      )}

      <SeriesFormDialog
        key={`${seriesToEdit?.id ?? "new"}-${dialogOpen}`}
        initialPublicationId={publicationFilter || undefined}
        initialPublicationName={publicationNames.get(publicationFilter)}
        onOpenChange={(open) => {
          setDialogOpen(open)
          if (!open) setSeriesToEdit(null)
        }}
        onSubmit={handleSubmit}
        open={dialogOpen}
        series={seriesToEdit}
      />
    </section>
  )
}
