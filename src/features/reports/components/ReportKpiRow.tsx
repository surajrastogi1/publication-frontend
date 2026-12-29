import { Card, CardContent, CardHeader, CardTitle } from "@/components/card"
import type { DashboardReport } from "@/features/reports/types/report.types"
import { calculateNetPosition, formatPercent } from "@/features/reports/utils/report-aggregation"
import { formatFinancialAmount } from "@/utils/financial-format"

interface ReportKpiRowProps {
  summary: DashboardReport
}

export function ReportKpiRow({ summary }: ReportKpiRowProps) {
  const netPosition = calculateNetPosition(summary.total_receivables, summary.total_payables)
  const metrics = [
    { label: "Purchases", value: formatFinancialAmount(summary.total_purchases) },
    { label: "Sales", value: formatFinancialAmount(summary.total_sales) },
    {
      label: "Gross margin",
      value: formatFinancialAmount(summary.total_gross_margin),
      detail: `${formatPercent(summary.total_gross_margin, summary.total_sales)} of sales`,
    },
    { label: "Payments received", value: formatFinancialAmount(summary.payments_received) },
    { label: "Payments made", value: formatFinancialAmount(summary.payments_made) },
    { label: "Current receivables", value: formatFinancialAmount(summary.total_receivables) },
    { label: "Current payables", value: formatFinancialAmount(summary.total_payables) },
    { label: "Net position", value: formatFinancialAmount(netPosition) },
  ]

  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {metrics.map((metric) => (
        <Card className="border border-slate-200 shadow-none" key={metric.label}>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">{metric.label}</CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <p className="text-xl font-semibold tabular-nums">{metric.value}</p>
            {metric.detail && <p className="mt-1 text-xs text-muted-foreground">{metric.detail}</p>}
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
