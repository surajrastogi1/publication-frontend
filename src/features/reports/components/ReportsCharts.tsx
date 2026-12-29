import {
  Bar,
  BarChart,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"
import { BarChart3, TrendingUp } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/card"
import { EmptyState } from "@/components/common/EmptyState"
import type { MonthlyReportRow, PartyBalanceReportRow } from "@/features/reports/types/report.types"
import { formatFinancialAmount } from "@/utils/financial-format"

interface ReportsChartsProps {
  monthly: MonthlyReportRow[]
  outstanding: PartyBalanceReportRow[]
}

export function ReportsCharts({ monthly, outstanding }: ReportsChartsProps) {
  const trendData = monthly.map((row) => ({
    ...row,
    purchases: Number(row.purchases),
    sales: Number(row.sales),
    margin: Number(row.margin),
  }))
  const duesData = outstanding.slice(0, 10).map((row) => ({
    name: row.party_name,
    balance: Number(row.balance),
  }))

  return (
    <div className="grid gap-5 xl:grid-cols-2">
      <Card className="border border-slate-200 shadow-none">
        <CardHeader>
          <CardTitle>Purchases, sales & margin</CardTitle>
          <CardDescription>Monthly invoice totals based on paginated invoice data.</CardDescription>
        </CardHeader>
        <CardContent>
          {trendData.length > 0 ? (
            <div className="h-80 w-full">
              <ResponsiveContainer height="100%" width="100%">
                <ComposedChart data={trendData} margin={{ top: 8, right: 12, left: 8, bottom: 0 }}>
                  <CartesianGrid stroke="#e2e8f0" strokeDasharray="3 3" vertical={false} />
                  <XAxis axisLine={false} dataKey="month" tickLine={false} />
                  <YAxis
                    axisLine={false}
                    tickFormatter={(value: number) => formatFinancialAmount(value)}
                    tickLine={false}
                    width={96}
                  />
                  <Tooltip
                    formatter={(value) => typeof value === "number" || typeof value === "string"
                      ? formatFinancialAmount(value)
                      : ""}
                  />
                  <Bar dataKey="purchases" fill="#1e3a8a" name="Purchases" radius={[3, 3, 0, 0]} />
                  <Bar dataKey="sales" fill="#64748b" name="Sales" radius={[3, 3, 0, 0]} />
                  <Line dataKey="margin" dot={false} name="Gross margin" stroke="#0f766e" strokeWidth={2} />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <EmptyState
              description="No dated confirmed purchase or sales invoices match this report period."
              icon={TrendingUp}
              title="No trend data"
            />
          )}
        </CardContent>
      </Card>

      <Card className="border border-slate-200 shadow-none">
        <CardHeader>
          <CardTitle>Outstanding dues by distributor</CardTitle>
          <CardDescription>Current positive receivable balances; this is not an aging report.</CardDescription>
        </CardHeader>
        <CardContent>
          {duesData.length > 0 ? (
            <div className="h-80 w-full">
              <ResponsiveContainer height="100%" width="100%">
                <BarChart data={duesData} layout="vertical" margin={{ top: 4, right: 12, left: 8, bottom: 0 }}>
                  <CartesianGrid stroke="#e2e8f0" strokeDasharray="3 3" horizontal={false} />
                  <XAxis
                    axisLine={false}
                    tickFormatter={(value: number) => formatFinancialAmount(value)}
                    tickLine={false}
                    type="number"
                  />
                  <YAxis
                    axisLine={false}
                    dataKey="name"
                    tickLine={false}
                    type="category"
                    width={150}
                  />
                  <Tooltip
                    formatter={(value) => typeof value === "number" || typeof value === "string"
                      ? formatFinancialAmount(value)
                      : ""}
                  />
                  <Bar dataKey="balance" fill="#b45309" name="Current receivable" radius={[0, 3, 3, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <EmptyState
              description="No distributor has a positive current receivable balance."
              icon={BarChart3}
              title="No outstanding distributor dues"
            />
          )}
        </CardContent>
      </Card>
    </div>
  )
}
