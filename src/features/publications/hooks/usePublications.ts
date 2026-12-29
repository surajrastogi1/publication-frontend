import axios from "axios"
import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query"
import { toast } from "sonner"
import {
  createPublication,
  deactivatePublication,
  getPublicationById,
  getPublicationPurchaseInvoices,
  getPublications,
  getPublicationSeries,
  updatePublication,
} from "@/features/publications/services/publication.service"
import type {
  PublicationCreate,
  PublicationUpdate,
} from "@/features/publications/types/publication.types"

const PUBLICATION_PAGE_SIZE = 50

export const publicationQueryKeys = {
  all: ["publications"] as const,
  lists: () => [...publicationQueryKeys.all, "list"] as const,
  detail: (publicationId: string) => [...publicationQueryKeys.all, "detail", publicationId] as const,
  series: (publicationId: string) => [...publicationQueryKeys.all, "series", publicationId] as const,
  invoices: (publicationId: string) => [...publicationQueryKeys.all, "invoices", publicationId] as const,
}

function mutationErrorMessage(error: unknown, action: string) {
  if (axios.isAxiosError(error)) {
    if (error.response?.status === 409) {
      return "A publication with this name already exists."
    }
    if (error.response?.status === 404) {
      return "The publication could not be found."
    }
  }

  return `Unable to ${action} publication. Please try again.`
}

export function usePublications() {
  return useInfiniteQuery({
    queryKey: publicationQueryKeys.lists(),
    initialPageParam: 0,
    queryFn: ({ pageParam }) => getPublications({
      include_inactive: true,
      skip: pageParam,
      limit: PUBLICATION_PAGE_SIZE,
    }),
    getNextPageParam: (lastPage, allPages) =>
      lastPage.length === PUBLICATION_PAGE_SIZE
        ? allPages.length * PUBLICATION_PAGE_SIZE
        : undefined,
  })
}

export function usePublication(publicationId: string) {
  return useQuery({
    queryKey: publicationQueryKeys.detail(publicationId),
    queryFn: () => getPublicationById(publicationId),
    enabled: publicationId.length > 0,
  })
}

export function usePublicationSeries(publicationId: string) {
  return useQuery({
    queryKey: publicationQueryKeys.series(publicationId),
    queryFn: () => getPublicationSeries(publicationId),
    enabled: publicationId.length > 0,
  })
}

export function usePublicationPurchaseInvoices(publicationId: string) {
  return useQuery({
    queryKey: publicationQueryKeys.invoices(publicationId),
    queryFn: () => getPublicationPurchaseInvoices(publicationId),
    enabled: publicationId.length > 0,
  })
}

export function useCreatePublication() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: PublicationCreate) => createPublication(payload),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: publicationQueryKeys.all })
      toast.success("Publication created.")
    },
    onError: (error: unknown) => toast.error(mutationErrorMessage(error, "create")),
  })
}

export function useUpdatePublication() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ publicationId, payload }: {
      publicationId: string
      payload: PublicationUpdate
    }) => updatePublication(publicationId, payload),
    onSuccess: async (publication) => {
      await queryClient.invalidateQueries({ queryKey: publicationQueryKeys.all })
      queryClient.setQueryData(
        publicationQueryKeys.detail(publication.id),
        publication
      )
      toast.success("Publication updated.")
    },
    onError: (error: unknown) => toast.error(mutationErrorMessage(error, "update")),
  })
}

export function useDeactivatePublication() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (publicationId: string) => deactivatePublication(publicationId),
    onSuccess: async (publication) => {
      await queryClient.invalidateQueries({ queryKey: publicationQueryKeys.all })
      queryClient.setQueryData(
        publicationQueryKeys.detail(publication.id),
        publication
      )
      toast.success("Publication deactivated.")
    },
    onError: (error: unknown) => toast.error(mutationErrorMessage(error, "deactivate")),
  })
}
