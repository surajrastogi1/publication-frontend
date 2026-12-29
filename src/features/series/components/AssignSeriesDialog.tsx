import { useState } from "react"
import { Controller, useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { LoaderCircle } from "lucide-react"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/dialog"
import { SearchInput } from "@/components/common/SearchInput"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/select"
import { EmptyState } from "@/components/common/EmptyState"
import { TableSkeleton } from "@/components/common/LoadingSkeleton"
import { useSeries } from "@/features/series/hooks/useSeries"
import { useAssignDistributorToSeries } from "@/features/series/hooks/useSeries"
import {
  seriesSelectionSchema,
  type SeriesSelectionFormValues,
} from "@/features/series/schemas/series.schema"
import type { Series } from "@/features/series/types/series.types"

interface AssignSeriesDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  distributorId: string
}

export function AssignSeriesDialog({
  open,
  onOpenChange,
  distributorId,
}: AssignSeriesDialogProps) {
  const [search, setSearch] = useState("")
  const seriesQuery = useSeries(search)
  const assignment = useAssignDistributorToSeries()
  const series = seriesQuery.data?.pages.flatMap((page) => page) ?? []
  const activeSeries = series.filter((item) => item.is_active)
  const { control, handleSubmit, formState: { errors, isSubmitting }, reset } =
    useForm<SeriesSelectionFormValues>({
      resolver: zodResolver(seriesSelectionSchema),
      defaultValues: { series_id: "" },
    })

  const onSubmit = (values: SeriesSelectionFormValues) => {
    assignment.mutate({
        distributor_id: distributorId,
        series_id: values.series_id,
      }, {
        onSuccess: () => {
          reset()
          onOpenChange(false)
        },
      })
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) {
          reset()
          setSearch("")
        }
        onOpenChange(nextOpen)
      }}
    >
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Assign series</DialogTitle>
          <DialogDescription>
            Select one active series to assign to this distributor.
          </DialogDescription>
        </DialogHeader>

        {seriesQuery.isLoading ? (
          <TableSkeleton rows={3} columns={2} />
        ) : seriesQuery.isError ? (
          <EmptyState
            action={
              <Button onClick={() => void seriesQuery.refetch()} variant="outline">
                Retry
              </Button>
            }
            description="Series options could not be loaded."
            title="Unable to load series"
          />
        ) : activeSeries.length === 0 && !seriesQuery.hasNextPage ? (
          <EmptyState
            description="Create an active series before assigning it to this distributor."
            title="No active series"
          />
        ) : (
          <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
            <SearchInput
              aria-label="Search series"
              onChange={(event) => setSearch(event.target.value)}
              onClear={() => setSearch("")}
              placeholder="Search series"
              value={search}
            />
            {activeSeries.length === 0 ? (
              <EmptyState
                description="No active series are loaded yet. Load another page to continue."
                title="No active series on this page"
              />
            ) : <Controller
              control={control}
              name="series_id"
              render={({ field }) => (
                <Select
                  onValueChange={(value) => field.onChange(value ?? "")}
                  value={field.value}
                >
                  <SelectTrigger
                    aria-invalid={Boolean(errors.series_id)}
                    className="w-full"
                  >
                    <SelectValue placeholder="Select a series" />
                  </SelectTrigger>
                  <SelectContent>
                    {activeSeries.map((item: Series) => (
                      <SelectItem key={item.id} value={item.id}>
                        {item.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />}
            {errors.series_id && (
              <p className="text-sm text-destructive" role="alert">{errors.series_id.message}</p>
            )}
            {seriesQuery.hasNextPage && (
              <Button
                disabled={seriesQuery.isFetchingNextPage}
                onClick={() => void seriesQuery.fetchNextPage()}
                type="button"
                variant="outline"
              >
                {seriesQuery.isFetchingNextPage ? "Loading..." : "Load more series"}
              </Button>
            )}
            <DialogFooter>
              <Button
                disabled={isSubmitting || assignment.isPending}
                onClick={() => onOpenChange(false)}
                type="button"
                variant="outline"
              >
                Cancel
              </Button>
              <Button disabled={isSubmitting || assignment.isPending} type="submit">
                {(isSubmitting || assignment.isPending) && (
                  <LoaderCircle aria-hidden="true" className="animate-spin" />
                )}
                Assign series
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  )
}
