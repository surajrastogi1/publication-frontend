import type { LucideIcon } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/card"
import type { DecimalValue } from "@/features/dashboard/types/dashboard.types"
import { formatCount, formatINR } from "@/features/dashboard/utils/dashboard-format"

interface KpiCardProps {
  title: string
  value: DecimalValue
  format: "currency" | "count"
  icon: LucideIcon
  subtitle?: string
}

export function KpiCard({ title, value, format, icon: Icon, subtitle }: KpiCardProps) {
  return (
    <Card className="min-w-0 border border-slate-200 shadow-none">
      <CardHeader className="flex-row items-start justify-between gap-3 space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
        <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <Icon aria-hidden="true" className="size-4" />
        </div>
      </CardHeader>
      <CardContent>
        <p className="truncate text-2xl font-semibold tracking-tight text-foreground">
          {format === "currency" ? formatINR(value) : formatCount(Number(value))}
        </p>
        {subtitle && <p className="mt-1 truncate text-xs text-muted-foreground">{subtitle}</p>}
      </CardContent>
    </Card>
  )
}
