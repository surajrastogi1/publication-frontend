import { api } from "@/lib/axios"
import type {
  Distributor,
  DistributorSeriesAssignment,
  DistributorSeriesCreate,
  Series,
  SeriesCreate,
  SeriesDistributorAssignment,
  SeriesListParams,
  SeriesUpdate,
} from "@/features/series/types/series.types"

export async function getSeriesList(params: SeriesListParams = {}) {
  const { data } = await api.get<Series[]>("/series", { params })
  return data
}

export async function getSeriesById(seriesId: string) {
  const { data } = await api.get<Series>(`/series/${seriesId}`)
  return data
}

export async function createSeries(payload: SeriesCreate) {
  const { data } = await api.post<Series>("/series", payload)
  return data
}

export async function updateSeries(seriesId: string, payload: SeriesUpdate) {
  const { data } = await api.patch<Series>(`/series/${seriesId}`, payload)
  return data
}

export async function deactivateSeries(seriesId: string) {
  const { data } = await api.delete<Series>(`/series/${seriesId}`)
  return data
}

export async function assignDistributorToSeries(payload: DistributorSeriesCreate) {
  const { data } = await api.post<DistributorSeriesAssignment>("/series/assignments", payload)
  return data
}

export async function unassignDistributorFromSeries(seriesId: string, distributorId: string) {
  const { data } = await api.delete<DistributorSeriesAssignment>(
    `/series/${seriesId}/distributors/${distributorId}`
  )
  return data
}

export async function getSeriesDistributorAssignments(
  seriesId: string,
  includeInactive = false
): Promise<SeriesDistributorAssignment[]> {
  const { data: assignments } = await api.get<DistributorSeriesAssignment[]>(
    `/series/${seriesId}/distributors`,
    { params: { include_inactive: includeInactive } }
  )

  const distributorsById = new Map<string, Distributor>()
  await Promise.all(
    [...new Set(assignments.map((assignment) => assignment.distributor_id))]
      .map(async (distributorId) => {
        const { data: distributor } = await api.get<Distributor>(`/distributors/${distributorId}`)
        distributorsById.set(distributor.id, distributor)
      })
  )

  return assignments.map((assignment) => ({
    assignment,
    distributor: distributorsById.get(assignment.distributor_id) ?? null,
  }))
}

export async function getDistributorSeriesAssignments(
  distributorId: string,
  includeInactive = false
) {
  const { data } = await api.get<DistributorSeriesAssignment[]>(
    `/series/by-distributor/${distributorId}`,
    { params: { include_inactive: includeInactive } }
  )
  return data
}
