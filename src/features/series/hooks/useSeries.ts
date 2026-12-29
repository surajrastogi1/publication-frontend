import axios from "axios"
import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query"
import { toast } from "sonner"
import { distributorQueryKeys } from "@/features/distributors/hooks/useDistributors"
import { publicationQueryKeys } from "@/features/publications/hooks/usePublications"
import {
  assignDistributorToSeries,
  createSeries,
  deactivateSeries,
  getDistributorSeriesAssignments,
  getSeriesById,
  getSeriesDistributorAssignments,
  getSeriesList,
  unassignDistributorFromSeries,
  updateSeries,
} from "@/features/series/services/series.service"
import type {
  DistributorSeriesCreate,
  SeriesCreate,
  SeriesUpdate,
} from "@/features/series/types/series.types"

const SERIES_PAGE_SIZE = 50

export const seriesQueryKeys = {
  all: ["series"] as const,
  lists: () => [...seriesQueryKeys.all, "list"] as const,
  list: (search: string, publicationId: string) =>
    [...seriesQueryKeys.lists(), search, publicationId] as const,
  detail: (seriesId: string) => [...seriesQueryKeys.all, "detail", seriesId] as const,
  distributors: (seriesId: string) => [...seriesQueryKeys.all, "distributors", seriesId] as const,
  byDistributor: (distributorId: string) =>
    [...seriesQueryKeys.all, "by-distributor", distributorId] as const,
}

async function invalidateSeriesRelations(queryClient: ReturnType<typeof useQueryClient>) {
  await Promise.all([
    queryClient.invalidateQueries({ queryKey: seriesQueryKeys.all }),
    queryClient.invalidateQueries({ queryKey: publicationQueryKeys.all }),
    queryClient.invalidateQueries({ queryKey: distributorQueryKeys.all }),
  ])
}

function mutationErrorMessage(error: unknown, action: string) {
  if (axios.isAxiosError(error)) {
    if (error.response?.status === 409) {
      return action === "assign"
        ? "This distributor is already assigned to the series."
        : "A series with this name already exists for the selected publication."
    }
    if (error.response?.status === 404) {
      return "The selected series, publication, or distributor could not be found."
    }
  }
  const subject = action === "assign" || action === "unassign"
    ? "distributor assignment"
    : "series"
  return `Unable to ${action} ${subject}. Please try again.`
}

export function useSeries(search = "", publicationId = "", enabled = true) {
  return useInfiniteQuery({
    queryKey: seriesQueryKeys.list(search.trim(), publicationId),
    enabled,
    initialPageParam: 0,
    queryFn: ({ pageParam }) => getSeriesList({
      search: search.trim() || undefined,
      publication_id: publicationId || undefined,
      include_inactive: true,
      skip: pageParam,
      limit: SERIES_PAGE_SIZE,
    }),
    getNextPageParam: (lastPage, allPages) =>
      lastPage.length === SERIES_PAGE_SIZE
        ? allPages.length * SERIES_PAGE_SIZE
        : undefined,
  })
}

export function useSeriesById(seriesId: string) {
  return useQuery({
    queryKey: seriesQueryKeys.detail(seriesId),
    queryFn: () => getSeriesById(seriesId),
    enabled: seriesId.length > 0,
  })
}

export function useSeriesDistributorAssignments(seriesId: string, includeInactive = true) {
  return useQuery({
    queryKey: [...seriesQueryKeys.distributors(seriesId), includeInactive],
    queryFn: () => getSeriesDistributorAssignments(seriesId, includeInactive),
    enabled: seriesId.length > 0,
  })
}

export function useDistributorSeriesAssignments(distributorId: string, includeInactive = true) {
  return useQuery({
    queryKey: [...seriesQueryKeys.byDistributor(distributorId), includeInactive],
    queryFn: () => getDistributorSeriesAssignments(distributorId, includeInactive),
    enabled: distributorId.length > 0,
  })
}

export function useCreateSeries() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: SeriesCreate) => createSeries(payload),
    onSuccess: async () => {
      await invalidateSeriesRelations(queryClient)
      toast.success("Series created.")
    },
    onError: (error: unknown) => toast.error(mutationErrorMessage(error, "create")),
  })
}

export function useUpdateSeries() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ seriesId, payload }: { seriesId: string; payload: SeriesUpdate }) =>
      updateSeries(seriesId, payload),
    onSuccess: async (series) => {
      await invalidateSeriesRelations(queryClient)
      queryClient.setQueryData(seriesQueryKeys.detail(series.id), series)
      toast.success("Series updated.")
    },
    onError: (error: unknown) => toast.error(mutationErrorMessage(error, "update")),
  })
}

export function useDeactivateSeries() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (seriesId: string) => deactivateSeries(seriesId),
    onSuccess: async (series) => {
      await invalidateSeriesRelations(queryClient)
      queryClient.setQueryData(seriesQueryKeys.detail(series.id), series)
      toast.success("Series deactivated.")
    },
    onError: (error: unknown) => toast.error(mutationErrorMessage(error, "deactivate")),
  })
}

export function useAssignDistributorToSeries() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: DistributorSeriesCreate) => assignDistributorToSeries(payload),
    onSuccess: async () => {
      await invalidateSeriesRelations(queryClient)
      toast.success("Distributor assigned to series.")
    },
    onError: (error: unknown) => toast.error(mutationErrorMessage(error, "assign")),
  })
}

export function useUnassignDistributorFromSeries() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ seriesId, distributorId }: {
      seriesId: string
      distributorId: string
    }) => unassignDistributorFromSeries(seriesId, distributorId),
    onSuccess: async () => {
      await invalidateSeriesRelations(queryClient)
      toast.success("Distributor unassigned from series.")
    },
    onError: (error: unknown) => toast.error(mutationErrorMessage(error, "unassign")),
  })
}
