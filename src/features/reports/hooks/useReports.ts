import { useQuery } from "@tanstack/react-query"
import { getReportSnapshot } from "@/features/reports/services/report.service"
import type { ReportFilters } from "@/features/reports/types/report.types"

export const reportQueryKeys = {
  all: ["reports"] as const,
  snapshot: (filters: ReportFilters) => [...reportQueryKeys.all, "snapshot", filters] as const,
}

export function useReports(filters: ReportFilters) {
  return useQuery({
    queryKey: reportQueryKeys.snapshot(filters),
    queryFn: ({ signal }) => getReportSnapshot(filters, signal),
    staleTime: 60_000,
  })
}
