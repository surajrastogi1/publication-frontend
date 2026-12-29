import { api } from "@/lib/axios"
import type {
  AssignedSeries,
  Distributor,
  DistributorCreate,
  DistributorLedger,
  DistributorListParams,
  DistributorPayment,
  DistributorSalesInvoice,
  DistributorSeriesAssignment,
  DistributorUpdate,
  Series,
} from "@/features/distributors/types/distributor.types"

export async function getDistributors(params: DistributorListParams = {}) {
  const { data } = await api.get<Distributor[]>("/distributors", { params })
  return data
}

export async function getDistributorById(distributorId: string) {
  const { data } = await api.get<Distributor>(`/distributors/${distributorId}`)
  return data
}

export async function createDistributor(payload: DistributorCreate) {
  const { data } = await api.post<Distributor>("/distributors", payload)
  return data
}

export async function updateDistributor(distributorId: string, payload: DistributorUpdate) {
  const { data } = await api.patch<Distributor>(`/distributors/${distributorId}`, payload)
  return data
}

export async function deactivateDistributor(distributorId: string) {
  const { data } = await api.delete<Distributor>(`/distributors/${distributorId}`)
  return data
}

export async function getDistributorAssignedSeries(distributorId: string): Promise<AssignedSeries[]> {
  const { data: assignments } = await api.get<DistributorSeriesAssignment[]>(
    `/series/by-distributor/${distributorId}`,
    { params: { include_inactive: true } }
  )

  const seriesById = new Map<string, Series>()
  await Promise.all(
    [...new Set(assignments.map((assignment) => assignment.series_id))].map(async (seriesId) => {
      const { data: series } = await api.get<Series>(`/series/${seriesId}`)
      seriesById.set(series.id, series)
    })
  )

  return assignments.map((assignment) => ({
    assignment,
    series: seriesById.get(assignment.series_id) ?? null,
  }))
}

export async function getDistributorSalesInvoices(distributorId: string) {
  const { data } = await api.get<DistributorSalesInvoice[]>("/sales-invoices", {
    params: {
      distributor_id: distributorId,
      skip: 0,
      limit: 10,
    },
  })
  return data
}

export async function getDistributorPayments(distributorId: string) {
  const { data } = await api.get<DistributorPayment[]>("/payments", {
    params: {
      party_type: "distributor",
      party_id: distributorId,
      skip: 0,
      limit: 10,
    },
  })
  return data
}

export async function getDistributorLedger(distributorId: string) {
  const { data } = await api.get<DistributorLedger>(`/ledgers/distributors/${distributorId}`)
  return data
}
