import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"
import { BarChart3 } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/card"
import { EmptyState } from "@/components/common/EmptyState"
import type { MonthlyPurchaseSalesPoint } from "@/features/dashboard/types/dashboard.types"
import { formatINR } from "@/features/dashboard/utils/dashboard-format"

interface PurchaseVsSalesChartProps {
  data: MonthlyPurchaseSalesPoint[]
  hasMonthlySeries: boolean
}

export function PurchaseVsSalesChart({ data, hasMonthlySeries }: PurchaseVsSalesChartProps) {
  const chartData = data.map((point) => ({
    ...point,
    purchases: Number(point.purchases),
    sales: Number(point.sales),
  }))

  return (
    <Card className="border border-slate-200 shadow-none">
      <CardHeader>
        <CardTitle>Purchases vs. sales</CardTitle>
        <CardDescription>Monthly invoice totals</CardDescription>
      </CardHeader>
      <CardContent>
        {hasMonthlySeries && chartData.length > 0 ? (
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 8, right: 8, left: 8, bottom: 0 }}>
                <CartesianGrid stroke="#e2e8f0" strokeDasharray="3 3" vertical={false} />
                <XAxis axisLine={false} dataKey="month" tickLine={false} />
                <YAxis
                  axisLine={false}
                  tickFormatter={(value: number) => formatINR(value)}
                  tickLine={false}
                  width={84}
                />
                <Tooltip
                  formatter={(value) => typeof value === "number" || typeof value === "string"
                    ? formatINR(value)
                    : ""}
                />
                <Legend />
                <Bar dataKey="purchases" fill="#1e3a8a" name="Purchases" radius={[4, 4, 0, 0]} />
                <Bar dataKey="sales" fill="#94a3b8" name="Sales" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <EmptyState
            description="Monthly purchase and sales totals are not currently returned by the backend. The chart will appear when that endpoint is available."
            icon={BarChart3}
            title="Monthly trend unavailable"
          />
        )}
      </CardContent>
    </Card>
  )
}
