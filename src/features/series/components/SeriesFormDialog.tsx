import { useState } from "react"
import axios from "axios"
import { zodResolver } from "@hookform/resolvers/zod"
import { Controller, useForm } from "react-hook-form"
import { LoaderCircle } from "lucide-react"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/select"
import { usePublications } from "@/features/publications/hooks/usePublications"
import {
  seriesSchema,
  toSeriesCreatePayload,
  type SeriesFormValues,
} from "@/features/series/schemas/series.schema"
import type { Series, SeriesCreate } from "@/features/series/types/series.types"

interface SeriesFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  series?: Series | null
  initialPublicationId?: string
  initialPublicationName?: string
  onSubmit: (payload: SeriesCreate, series?: Series) => Promise<void>
}

const emptyValues: SeriesFormValues = {
  publication_id: "",
  name: "",
  description: "",
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null
}

export function SeriesFormDialog({
  open,
  onOpenChange,
  series,
  initialPublicationId,
  initialPublicationName,
  onSubmit,
}: SeriesFormDialogProps) {
  const [formError, setFormError] = useState<string | null>(null)
  const [publicationSearch, setPublicationSearch] = useState("")
  const publicationsQuery = usePublications()
  const {
    register,
    handleSubmit,
    control,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<SeriesFormValues>({
    resolver: zodResolver(seriesSchema),
    defaultValues: series
      ? {
          publication_id: series.publication_id,
          name: series.name,
          description: series.description ?? "",
        }
      : {
          ...emptyValues,
          publication_id: initialPublicationId ?? "",
        },
  })

  const publicationPages = publicationsQuery.data?.pages ?? []
  const publications = publicationPages.flatMap((page) => page)
  const selectedPublication = publications.find((publication) => publication.id === (series?.publication_id ?? initialPublicationId))
  const filteredPublications = publications.filter((publication) => {
    const search = publicationSearch.trim().toLocaleLowerCase()
    return !search || publication.name.toLocaleLowerCase().includes(search)
  })

  const onFormSubmit = async (values: SeriesFormValues) => {
    setFormError(null)
    try {
      await onSubmit(toSeriesCreatePayload(values), series ?? undefined)
      onOpenChange(false)
    } catch (error: unknown) {
      const detail = axios.isAxiosError(error) && isRecord(error.response?.data)
        ? error.response.data.detail
        : undefined
      let hasFieldError = false

      if (Array.isArray(detail)) {
        for (const issue of detail) {
          if (!isRecord(issue) || !Array.isArray(issue.loc) || typeof issue.msg !== "string") continue
          const field = issue.loc.at(-1)
          if (field === "name" || field === "publication_id" || field === "description") {
            setError(field, { type: "server", message: issue.msg })
            hasFieldError = true
          }
        }
      }

      if (hasFieldError) return
      setFormError(axios.isAxiosError(error) && error.response?.status === 409
        ? "A series with this name already exists for the selected publication."
        : "Unable to save this series. Check the details and try again.")
    }
  }

  const isEditing = Boolean(series)
  const showSelectedPublicationFallback = !selectedPublication
    && Boolean(series?.publication_id || initialPublicationId)
  const selectedPublicationId = series?.publication_id ?? initialPublicationId
  const selectedPublicationLabel = selectedPublication?.name
    ?? (selectedPublicationId === initialPublicationId ? initialPublicationName : undefined)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Edit series" : "Add series"}</DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Update the series name and description. Its publication cannot be changed."
              : "Choose the publication this series belongs to and enter its details."}
          </DialogDescription>
        </DialogHeader>

        <form className="space-y-5" noValidate onSubmit={handleSubmit(onFormSubmit)}>
          <div className="space-y-2">
            <label className="text-sm font-medium" htmlFor="series-publication-search">
              Publication <span className="text-destructive">*</span>
            </label>
            {!isEditing && (
              <Input
                id="series-publication-search"
                onChange={(event) => setPublicationSearch(event.target.value)}
                placeholder="Search publications"
                value={publicationSearch}
              />
            )}
            <Controller
              control={control}
              name="publication_id"
              render={({ field }) => (
                <Select
                  disabled={isEditing || publicationsQuery.isLoading || Boolean(publicationsQuery.isError)}
                  onValueChange={(value) => field.onChange(value ?? "")}
                  value={field.value}
                >
                  <SelectTrigger
                    aria-describedby={errors.publication_id ? "series-publication-error" : undefined}
                    aria-invalid={Boolean(errors.publication_id)}
                    className="w-full"
                    id="series-publication"
                  >
                    <SelectValue placeholder={
                      publicationsQuery.isLoading
                        ? "Loading publications..."
                        : "Select a publication"
                    } />
                  </SelectTrigger>
                  <SelectContent>
                    {showSelectedPublicationFallback && selectedPublicationId && (
                      <SelectItem value={selectedPublicationId}>
                        {selectedPublicationLabel ?? "Selected publication"}
                      </SelectItem>
                    )}
                    {filteredPublications.map((publication) => (
                      <SelectItem key={publication.id} value={publication.id}>
                        {publication.name}{!publication.is_active ? " (inactive)" : ""}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            {errors.publication_id && (
              <p className="text-sm text-destructive" id="series-publication-error" role="alert">
                {errors.publication_id.message}
              </p>
            )}
            {publicationsQuery.isError && (
              <div className="flex items-center justify-between gap-2 text-sm text-destructive">
                <span>Publications could not be loaded.</span>
                <Button onClick={() => void publicationsQuery.refetch()} size="sm" type="button" variant="outline">
                  Retry
                </Button>
              </div>
            )}
            {!isEditing && publicationsQuery.hasNextPage && (
              <Button
                disabled={publicationsQuery.isFetchingNextPage}
                onClick={() => void publicationsQuery.fetchNextPage()}
                size="sm"
                type="button"
                variant="outline"
              >
                {publicationsQuery.isFetchingNextPage ? "Loading..." : "Load more publications"}
              </Button>
            )}
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium" htmlFor="series-name">
              Series name <span className="text-destructive">*</span>
            </label>
            <Input
              {...register("name")}
              autoFocus={!isEditing}
              id="series-name"
              maxLength={150}
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? "series-name-error" : undefined}
            />
            {errors.name && (
              <p className="text-sm text-destructive" id="series-name-error" role="alert">
                {errors.name.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium" htmlFor="series-description">Description</label>
            <textarea
              {...register("description")}
              className="min-h-24 w-full rounded-lg border border-input bg-transparent px-3 py-2 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
              id="series-description"
              aria-invalid={Boolean(errors.description)}
              aria-describedby={errors.description ? "series-description-error" : undefined}
            />
            {errors.description && (
              <p className="text-sm text-destructive" id="series-description-error" role="alert">
                {errors.description.message}
              </p>
            )}
          </div>

          {formError && <p className="text-sm text-destructive" role="alert">{formError}</p>}

          <DialogFooter>
            <Button
              disabled={isSubmitting}
              onClick={() => onOpenChange(false)}
              type="button"
              variant="outline"
            >
              Cancel
            </Button>
            <Button disabled={isSubmitting} type="submit">
              {isSubmitting && <LoaderCircle aria-hidden="true" className="animate-spin" />}
              {isSubmitting ? "Saving..." : isEditing ? "Save changes" : "Add series"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
