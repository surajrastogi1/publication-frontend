import axios from "axios"
import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query"
import { toast } from "sonner"
import {
  createDistributor,
  deactivateDistributor,
  getDistributorAssignedSeries,
  getDistributorById,
  getDistributorLedger,
  getDistributorPayments,
  getDistributorSalesInvoices,
  getDistributors,
  updateDistributor,
} from "@/features/distributors/services/distributor.service"
import type {
  DistributorCreate,
  DistributorUpdate,
} from "@/features/distributors/types/distributor.types"

const DISTRIBUTOR_PAGE_SIZE = 50

export const distributorQueryKeys = {
  all: ["distributors"] as const,
  lists: () => [...distributorQueryKeys.all, "list"] as const,
  detail: (distributorId: string) => [...distributorQueryKeys.all, "detail", distributorId] as const,
  series: (distributorId: string) => [...distributorQueryKeys.all, "series", distributorId] as const,
  salesInvoices: (distributorId: string) => [...distributorQueryKeys.all, "sales-invoices", distributorId] as const,
  payments: (distributorId: string) => [...distributorQueryKeys.all, "payments", distributorId] as const,
  ledger: (distributorId: string) => [...distributorQueryKeys.all, "ledger", distributorId] as const,
}

function mutationErrorMessage(error: unknown, action: string) {
  if (axios.isAxiosError(error) && error.response?.status === 404) {
    return "The distributor could not be found."
  }
  return `Unable to ${action} distributor. Please try again.`
}

export function useDistributors() {
  return useInfiniteQuery({
    queryKey: distributorQueryKeys.lists(),
    initialPageParam: 0,
    queryFn: ({ pageParam }) => getDistributors({
      include_inactive: true,
      skip: pageParam,
      limit: DISTRIBUTOR_PAGE_SIZE,
    }),
    getNextPageParam: (lastPage, allPages) =>
      lastPage.length === DISTRIBUTOR_PAGE_SIZE
        ? allPages.length * DISTRIBUTOR_PAGE_SIZE
        : undefined,
  })
}

export function useDistributor(distributorId: string) {
  return useQuery({
    queryKey: distributorQueryKeys.detail(distributorId),
    queryFn: () => getDistributorById(distributorId),
    enabled: distributorId.length > 0,
  })
}

export function useDistributorAssignedSeries(distributorId: string) {
  return useQuery({
    queryKey: distributorQueryKeys.series(distributorId),
    queryFn: () => getDistributorAssignedSeries(distributorId),
    enabled: distributorId.length > 0,
  })
}

export function useDistributorSalesInvoices(distributorId: string) {
  return useQuery({
    queryKey: distributorQueryKeys.salesInvoices(distributorId),
    queryFn: () => getDistributorSalesInvoices(distributorId),
    enabled: distributorId.length > 0,
  })
}

export function useDistributorPayments(distributorId: string) {
  return useQuery({
    queryKey: distributorQueryKeys.payments(distributorId),
    queryFn: () => getDistributorPayments(distributorId),
    enabled: distributorId.length > 0,
  })
}

export function useDistributorLedger(distributorId: string) {
  return useQuery({
    queryKey: distributorQueryKeys.ledger(distributorId),
    queryFn: () => getDistributorLedger(distributorId),
    enabled: distributorId.length > 0,
  })
}

export function useCreateDistributor() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: DistributorCreate) => createDistributor(payload),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: distributorQueryKeys.all })
      toast.success("Distributor created.")
    },
    onError: (error: unknown) => toast.error(mutationErrorMessage(error, "create")),
  })
}

export function useUpdateDistributor() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ distributorId, payload }: {
      distributorId: string
      payload: DistributorUpdate
    }) => updateDistributor(distributorId, payload),
    onSuccess: async (distributor) => {
      await queryClient.invalidateQueries({ queryKey: distributorQueryKeys.all })
      queryClient.setQueryData(distributorQueryKeys.detail(distributor.id), distributor)
      toast.success("Distributor updated.")
    },
    onError: (error: unknown) => toast.error(mutationErrorMessage(error, "update")),
  })
}

export function useDeactivateDistributor() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (distributorId: string) => deactivateDistributor(distributorId),
    onSuccess: async (distributor) => {
      await queryClient.invalidateQueries({ queryKey: distributorQueryKeys.all })
      queryClient.setQueryData(distributorQueryKeys.detail(distributor.id), distributor)
      toast.success("Distributor deactivated.")
    },
    onError: (error: unknown) => toast.error(mutationErrorMessage(error, "deactivate")),
  })
}
