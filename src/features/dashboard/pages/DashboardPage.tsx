import { lazy, Suspense } from "react"
import {
  Activity,
  BookText,
  CircleAlert,
  CreditCard,
  LoaderCircle,
  Receipt,
  ShoppingBag,
  TrendingUp,
  Wallet,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/card"
import { EmptyState } from "@/components/common/EmptyState"
import { PageHeader } from "@/components/common/PageHeader"
import { CardSkeleton, TableSkeleton } from "@/components/common/LoadingSkeleton"
import { KpiCard } from "@/features/dashboard/components/KpiCard"
import { QuickActions } from "@/features/dashboard/components/QuickActions"
import { RecentInvoicesTable } from "@/features/dashboard/components/RecentInvoicesTable"
import { useDashboardData } from "@/features/dashboard/hooks/useDashboardData"
import { formatCount, formatINR } from "@/features/dashboard/utils/dashboard-format"

const PurchaseVsSalesChart = lazy(() =>
  import("@/features/dashboard/components/PurchaseVsSalesChart")
    .then((module) => ({ default: module.PurchaseVsSalesChart }))
)

function DashboardLoading() {
  return (
    <div className="space-y-6" aria-label="Loading dashboard" aria-busy="true">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }, (_, index) => (
          <Card key={index} className="border border-slate-200 shadow-none">
            <CardHeader className="flex-row items-center justify-between">
              <div className="h-4 w-28 animate-pulse rounded bg-muted" />
              <div className="size-9 animate-pulse rounded-lg bg-muted" />
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="h-7 w-36 animate-pulse rounded bg-muted" />
              <div className="h-3 w-28 animate-pulse rounded bg-muted" />
            </CardContent>
          </Card>
        ))}
      </div>
      <CardSkeleton />
      <Card className="border border-slate-200 shadow-none">
        <CardHeader><CardTitle>Recent invoices</CardTitle></CardHeader>
        <CardContent><TableSkeleton rows={5} columns={6} /></CardContent>
      </Card>
    </div>
  )
}

export function DashboardPage() {
  const { data, isError, isFetching, isLoading, refetch } = useDashboardData()

  if (isLoading) {
    return (
      <section className="space-y-6">
        <PageHeader title="Dashboard" description="Overview of publication billing activity." />
        <QuickActions />
        <DashboardLoading />
      </section>
    )
  }

  if (isError || !data) {
    return (
      <section className="space-y-6">
        <PageHeader title="Dashboard" description="Overview of publication billing activity." />
        <Card className="border border-slate-200 shadow-none">
          <CardContent className="pt-6">
            <EmptyState
              action={
                <Button disabled={isFetching} onClick={() => void refetch()}>
                  {isFetching && <LoaderCircle aria-hidden="true" className="animate-spin" />}
                  Try again
                </Button>
              }
              description="The dashboard data could not be loaded. Check your connection and retry."
              icon={CircleAlert}
              title="Unable to load dashboard"
            />
          </CardContent>
        </Card>
      </section>
    )
  }

  const { summary, pendingBalances } = data

  return (
    <section className="space-y-6">
      <PageHeader
        title="Dashboard"
        description="Overview of publication billing activity."
        actions={
          <Button
            disabled={isFetching}
            onClick={() => void refetch()}
            variant="outline"
          >
            {isFetching
              ? <LoaderCircle aria-hidden="true" className="animate-spin" />
              : <Activity aria-hidden="true" />}
            Refresh
          </Button>
        }
      />

      <QuickActions />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <KpiCard
          format="currency"
          icon={ShoppingBag}
          subtitle={`${formatCount(summary.purchase_invoice_count)} purchase invoices`}
          title="Total purchases"
          value={summary.total_purchases}
        />
        <KpiCard
          format="currency"
          icon={Receipt}
          subtitle={`${formatCount(summary.sales_invoice_count)} sales invoices`}
          title="Total sales"
          value={summary.total_sales}
        />
        <KpiCard
          format="currency"
          icon={TrendingUp}
          title="Gross margin"
          value={summary.total_gross_margin}
        />
        <KpiCard
          format="currency"
          icon={Wallet}
          title="Receivables"
          value={pendingBalances.receivables}
        />
        <KpiCard
          format="currency"
          icon={BookText}
          title="Payables"
          value={pendingBalances.payables}
        />
        <KpiCard
          format="currency"
          icon={CreditCard}
          subtitle={`Payments made: ${formatINR(summary.payments_made)}`}
          title="Payments received"
          value={summary.payments_received}
        />
      </div>

      <Suspense fallback={<CardSkeleton />}>
        <PurchaseVsSalesChart
          data={data.monthlySeries}
          hasMonthlySeries={data.hasMonthlySeries}
        />
      </Suspense>

      <Card className="border border-slate-200 shadow-none">
        <CardHeader>
          <CardTitle>Recent invoices</CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <RecentInvoicesTable invoices={data.recentInvoices} />
        </CardContent>
      </Card>
    </section>
  )
}
