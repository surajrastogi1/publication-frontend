import { useQuery } from "@tanstack/react-query"
import { getDashboardData } from "@/features/dashboard/services/dashboard.service"

export function useDashboardData() {
  return useQuery({
    queryKey: ["dashboard", "overview"],
    queryFn: getDashboardData,
    staleTime: 60_000,
  })
}
