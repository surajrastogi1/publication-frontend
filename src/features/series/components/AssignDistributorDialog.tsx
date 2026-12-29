import { useState } from "react"
import { Controller, useForm } from "react-hook-form"
import { LoaderCircle } from "lucide-react"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/dialog"
import { SearchInput } from "@/components/common/SearchInput"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/select"
import { TableSkeleton } from "@/components/common/LoadingSkeleton"
import { EmptyState } from "@/components/common/EmptyState"
import { useDistributors } from "@/features/distributors/hooks/useDistributors"
import { useAssignDistributorToSeries } from "@/features/series/hooks/useSeries"
import {
  seriesAssignmentSchema,
  toSeriesAssignmentPayload,
  type SeriesAssignmentFormValues,
} from "@/features/series/schemas/series.schema"
import type { Series } from "@/features/series/types/series.types"
import { zodResolver } from "@hookform/resolvers/zod"

interface AssignDistributorDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  series: Series | null
}

export function AssignDistributorDialog({
  open,
  onOpenChange,
  series,
}: AssignDistributorDialogProps) {
  const [search, setSearch] = useState("")
  const assignment = useAssignDistributorToSeries()
  const distributorsQuery = useDistributors()
  const distributors = distributorsQuery.data?.pages.flatMap((page) => page) ?? []
  const activeDistributors = distributors.filter((distributor) => distributor.is_active)
  const normalizedSearch = search.trim().toLocaleLowerCase()
  const filteredDistributors = activeDistributors.filter((distributor) =>
    `${distributor.name} ${distributor.business_name ?? ""}`
      .toLocaleLowerCase()
      .includes(normalizedSearch)
  )
  const { control, handleSubmit, formState: { errors, isSubmitting }, reset } =
    useForm<SeriesAssignmentFormValues>({
      resolver: zodResolver(seriesAssignmentSchema),
      defaultValues: { distributor_id: "" },
    })

  const onSubmit = (values: SeriesAssignmentFormValues) => {
    if (!series) return
    assignment.mutate(toSeriesAssignmentPayload(values, series.id), {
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
          <DialogTitle>Assign distributor</DialogTitle>
          <DialogDescription>
            Select one distributor to assign to {series?.name ?? "this series"}. Assignments are made one at a time.
          </DialogDescription>
        </DialogHeader>

        {distributorsQuery.isLoading ? (
          <TableSkeleton rows={3} columns={2} />
        ) : distributorsQuery.isError ? (
          <EmptyState
            action={
              <Button onClick={() => void distributorsQuery.refetch()} variant="outline">
                Retry
              </Button>
            }
            description="Distributor options could not be loaded."
            title="Unable to load distributors"
          />
        ) : activeDistributors.length === 0 && !distributorsQuery.hasNextPage ? (
          <EmptyState
            description="Add an active distributor before assigning this series."
            title="No active distributors"
          />
        ) : (
          <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
            <SearchInput
              aria-label="Search distributors"
              onChange={(event) => setSearch(event.target.value)}
              onClear={() => setSearch("")}
              placeholder="Search distributors"
              value={search}
            />
            {activeDistributors.length === 0 ? (
              <EmptyState
                description="No active distributors are loaded yet. Load another page to continue."
                title="No active distributors on this page"
              />
            ) : <Controller
              control={control}
              name="distributor_id"
              render={({ field }) => (
                <Select
                  onValueChange={(value) => field.onChange(value ?? "")}
                  value={field.value}
                >
                  <SelectTrigger
                    aria-invalid={Boolean(errors.distributor_id)}
                    className="w-full"
                  >
                    <SelectValue placeholder="Select a distributor" />
                  </SelectTrigger>
                  <SelectContent>
                    {filteredDistributors.map((distributor) => (
                      <SelectItem key={distributor.id} value={distributor.id}>
                        {distributor.name}
                        {distributor.business_name ? ` — ${distributor.business_name}` : ""}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />}
            {errors.distributor_id && (
              <p className="text-sm text-destructive" role="alert">{errors.distributor_id.message}</p>
            )}
            {distributorsQuery.hasNextPage && (
              <Button
                disabled={distributorsQuery.isFetchingNextPage}
                onClick={() => void distributorsQuery.fetchNextPage()}
                type="button"
                variant="outline"
              >
                {distributorsQuery.isFetchingNextPage ? "Loading..." : "Load more distributors"}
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
                Assign distributor
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  )
}
