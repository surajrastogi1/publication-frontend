import { useMemo, useState } from "react"
import { Download, FileBarChart, Printer, RefreshCw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { EmptyState } from "@/components/common/EmptyState"
import { PageHeader } from "@/components/common/PageHeader"
import { TableSkeleton } from "@/components/common/LoadingSkeleton"
import { useDistributors } from "@/features/distributors/hooks/useDistributors"
import type { Distributor } from "@/features/distributors/types/distributor.types"
import { usePublications } from "@/features/publications/hooks/usePublications"
import type { Publication } from "@/features/publications/types/publication.types"
import { useSeries } from "@/features/series/hooks/useSeries"
import type { Series } from "@/features/series/types/series.types"
import { formatFinancialAmount } from "@/utils/financial-format"
import type { KeyboardEvent } from "react"
import { ReportDataTable } from "@/features/reports/components/ReportDataTable"
import { ReportFiltersBar, type ReportDatePreset, type ReportFilterValues } from "@/features/reports/components/ReportFiltersBar"
import { ReportKpiRow } from "@/features/reports/components/ReportKpiRow"
import { ReportsCharts } from "@/features/reports/components/ReportsCharts"
import { useReports } from "@/features/reports/hooks/useReports"
import { exportCsv } from "@/features/reports/utils/exportCsv"
import {
  buildReportViewData,
  calculateNetPosition,
  sumReportValues,
} from "@/features/reports/utils/report-aggregation"
import type {
  DistributorReportRow,
  MonthlyReportRow,
  PartyBalanceReportRow,
  PublicationReportRow,
  ReportFilters,
} from "@/features/reports/types/report.types"
import type { DataTableColumn } from "@/components/tables/DataTable"

type ReportTab = "overview" | "publications" | "distributors" | "outstanding"

const tabs: { id: ReportTab; label: string }[] = [
  { id: "overview", label: "Overview / P&L" },
  { id: "publications", label: "Publication-wise" },
  { id: "distributors", label: "Distributor-wise" },
  { id: "outstanding", label: "Outstanding dues" },
]

function localDate(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`
}

function initialDateRange() {
  const now = new Date()
  return {
    start_date: localDate(new Date(now.getFullYear(), now.getMonth(), 1)),
    end_date: localDate(now),
  }
}

function toReportFilters(values: ReportFilterValues): ReportFilters {
  return {
    start_date: values.start_date || undefined,
    end_date: values.end_date || undefined,
    publication_id: values.publication_id || undefined,
    distributor_id: values.distributor_id || undefined,
    series_id: values.series_id || undefined,
  }
}

function moneyCell(value: string | number) {
  return <span className="tabular-nums">{formatFinancialAmount(value)}</span>
}

function countCell(value: number) {
  return <span className="tabular-nums">{value.toLocaleString("en-IN")}</span>
}

function columnTotals<T>(rows: readonly T[], valueFor: (row: T) => string | number | null) {
  return sumReportValues(rows.map((row) => valueFor(row) ?? 0))
}

export function ReportsPage() {
  const initialRange = initialDateRange()
  const [draft, setDraft] = useState<ReportFilterValues>({
    ...initialRange,
    publication_id: "",
    distributor_id: "",
    series_id: "",
  })
  const [preset, setPreset] = useState<ReportDatePreset>("this_month")
  const [appliedFilters, setAppliedFilters] = useState<ReportFilters>(() => toReportFilters({
    ...initialRange,
    publication_id: "",
    distributor_id: "",
    series_id: "",
  }))
  const [activeTab, setActiveTab] = useState<ReportTab>("overview")
  const publicationQuery = usePublications()
  const distributorQuery = useDistributors()
  const seriesQuery = useSeries("", draft.publication_id)
  const reportQuery = useReports(appliedFilters)
  const publicationPages = publicationQuery.data?.pages
  const distributorPages = distributorQuery.data?.pages
  const seriesPages = seriesQuery.data?.pages
  const publications: Publication[] = useMemo(() => publicationPages?.flat() ?? [], [publicationPages])
  const distributors: Distributor[] = useMemo(() => distributorPages?.flat() ?? [], [distributorPages])
  const series: Series[] = useMemo(() => seriesPages?.flat() ?? [], [seriesPages])
  const publicationNames = useMemo(
    () => new Map(publications.map((publication) => [publication.id, publication.name])),
    [publications]
  )
  const viewData = useMemo(
    () => reportQuery.data
      ? buildReportViewData(reportQuery.data, appliedFilters, { publications: publicationNames })
      : null,
    [appliedFilters, publicationNames, reportQuery.data]
  )

  const applyFilters = () => setAppliedFilters(toReportFilters(draft))
  const resetFilters = () => {
    const emptyFilters = {
      start_date: "",
      end_date: "",
      publication_id: "",
      distributor_id: "",
      series_id: "",
    }
    setDraft(emptyFilters)
    setAppliedFilters({})
  }

  const monthlyColumns: DataTableColumn<MonthlyReportRow>[] = [
    { header: "Month", cell: (row) => <span className="font-medium">{row.month}</span> },
    { header: "Purchases", className: "text-right", cell: (row) => moneyCell(row.purchases) },
    { header: "Sales", className: "text-right", cell: (row) => moneyCell(row.sales) },
    { header: "Gross margin", className: "text-right", cell: (row) => moneyCell(row.margin) },
  ]
  const publicationColumns: DataTableColumn<PublicationReportRow>[] = [
    { header: "Publication", cell: (row) => <span className="font-medium">{row.publication_name}</span> },
    { header: "Invoices", className: "text-right", cell: (row) => countCell(row.invoice_count) },
    { header: "Purchases", className: "text-right", cell: (row) => moneyCell(row.total_purchases) },
    { header: "Discounts", className: "text-right", cell: (row) => moneyCell(row.total_discounts) },
    { header: "Payments made in period", className: "text-right", cell: (row) => moneyCell(row.payments_made) },
    { header: "Current ledger balance", className: "text-right", cell: (row) => moneyCell(row.current_payable) },
  ]
  const distributorColumns: DataTableColumn<DistributorReportRow>[] = [
    { header: "Distributor", cell: (row) => <span className="font-medium">{row.distributor_name}</span> },
    { header: "Invoices", className: "text-right", cell: (row) => countCell(row.invoice_count) },
    { header: "Sales", className: "text-right", cell: (row) => moneyCell(row.total_sales) },
    { header: "Gross margin", className: "text-right", cell: (row) => moneyCell(row.total_margin) },
    { header: "Payments received in period", className: "text-right", cell: (row) => moneyCell(row.payments_received) },
    { header: "Current receivable", className: "text-right", cell: (row) => moneyCell(row.current_receivable) },
  ]
  const outstandingColumns: DataTableColumn<PartyBalanceReportRow>[] = [
    { header: "Distributor", cell: (row) => <span className="font-medium">{row.party_name}</span> },
    { header: "Total debit", className: "text-right", cell: (row) => moneyCell(row.total_debit) },
    { header: "Total credit", className: "text-right", cell: (row) => moneyCell(row.total_credit) },
    { header: "Current receivable", className: "text-right", cell: (row) => moneyCell(row.balance) },
  ]

  const exportActiveReport = () => {
    if (!viewData) return
    const fileName = `publication-report-${activeTab}-${new Date().toISOString().slice(0, 10)}.csv`
    if (activeTab === "overview") {
      const summary = reportQuery.data?.summary
      if (!summary) return
      const rows: (string | number)[][] = [
        ["Period", `${appliedFilters.start_date ?? "All time"} to ${appliedFilters.end_date ?? "Current"}`, "", "", ""],
        ["Total purchases", summary.total_purchases, "", "", ""],
        ["Total sales", summary.total_sales, "", "", ""],
        ["Gross margin", summary.total_gross_margin, "", "", ""],
        ["Payments received", summary.payments_received, "", "", ""],
        ["Payments made", summary.payments_made, "", "", ""],
        ["Current receivables", summary.total_receivables, "", "", ""],
        ["Current payables", summary.total_payables, "", "", ""],
        ["Net position", calculateNetPosition(summary.total_receivables, summary.total_payables), "", "", ""],
        ["", "", "", "", ""],
        ...viewData.monthly.map((row) => [row.month, "", row.purchases, row.sales, row.margin]),
      ]
      rows.push([
        "Totals",
        "",
        columnTotals(viewData.monthly, (row) => row.purchases),
        columnTotals(viewData.monthly, (row) => row.sales),
        columnTotals(viewData.monthly, (row) => row.margin),
      ])
      exportCsv(fileName, ["Metric or month", "Value", "Purchases", "Sales", "Gross margin"], rows)
    } else if (activeTab === "publications") {
      const rows = viewData.publications.map((row) => [
        row.publication_name,
        row.invoice_count,
        row.total_purchases,
        row.total_discounts,
        row.payments_made,
        row.current_payable,
      ])
      rows.push([
        "Totals",
        viewData.publications.reduce((sum, row) => sum + row.invoice_count, 0),
        columnTotals(viewData.publications, (row) => row.total_purchases),
        columnTotals(viewData.publications, (row) => row.total_discounts),
        columnTotals(viewData.publications, (row) => row.payments_made),
        columnTotals(viewData.publications, (row) => row.current_payable),
      ])
      exportCsv(fileName, ["Publication", "Invoices", "Purchases", "Discounts", "Payments made in period", "Current ledger balance"], rows)
    } else if (activeTab === "distributors") {
      const rows = viewData.distributors.map((row) => [
        row.distributor_name,
        row.invoice_count,
        row.total_sales,
        row.total_margin,
        row.payments_received,
        row.current_receivable,
      ])
      rows.push([
        "Totals",
        viewData.distributors.reduce((sum, row) => sum + row.invoice_count, 0),
        columnTotals(viewData.distributors, (row) => row.total_sales),
        columnTotals(viewData.distributors, (row) => row.total_margin),
        columnTotals(viewData.distributors, (row) => row.payments_received),
        columnTotals(viewData.distributors, (row) => row.current_receivable),
      ])
      exportCsv(fileName, ["Distributor", "Invoices", "Sales", "Gross margin", "Payments received in period", "Current receivable"], rows)
    } else {
      const rows = viewData.outstanding.map((row) => [
        row.party_name,
        row.total_debit,
        row.total_credit,
        row.balance,
      ])
      rows.push([
        "Totals",
        columnTotals(viewData.outstanding, (row) => row.total_debit),
        columnTotals(viewData.outstanding, (row) => row.total_credit),
        columnTotals(viewData.outstanding, (row) => row.balance),
      ])
      exportCsv(fileName, ["Distributor", "Total debit", "Total credit", "Current receivable"], rows)
    }
  }

  const handleTabKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return
    event.preventDefault()
    const currentIndex = tabs.findIndex((tab) => tab.id === activeTab)
    const nextIndex = event.key === "ArrowRight"
      ? (currentIndex + 1) % tabs.length
      : (currentIndex + tabs.length - 1) % tabs.length
    setActiveTab(tabs[nextIndex].id)
    document.getElementById(`report-tab-${tabs[nextIndex].id}`)?.focus()
  }

  return (
    <section className="space-y-6">
      <PageHeader
        actions={
          <div className="flex flex-wrap gap-2 print:hidden">
            <Button disabled={!viewData} onClick={exportActiveReport} variant="outline">
              <Download aria-hidden="true" />
              Export CSV
            </Button>
            <Button onClick={() => window.print()} variant="outline">
              <Printer aria-hidden="true" />
              Print / Save PDF
            </Button>
          </div>
        }
        description="Financial summaries, party breakdowns, and current outstanding balances."
        title="Reports & Analytics"
      />

      <ReportFiltersBar
        distributors={distributors}
        series={series}
        hasMoreDistributors={Boolean(distributorQuery.hasNextPage)}
        hasMorePublications={Boolean(publicationQuery.hasNextPage)}
        hasMoreSeries={Boolean(seriesQuery.hasNextPage)}
        isLoadingMoreDistributors={distributorQuery.isFetchingNextPage}
        isLoadingMorePublications={publicationQuery.isFetchingNextPage}
        isLoadingMoreSeries={seriesQuery.isFetchingNextPage}
        isLoadingParties={publicationQuery.isLoading || distributorQuery.isLoading || seriesQuery.isLoading}
        onApply={applyFilters}
        onLoadMoreDistributors={() => void distributorQuery.fetchNextPage()}
        onLoadMorePublications={() => void publicationQuery.fetchNextPage()}
        onLoadMoreSeries={() => void seriesQuery.fetchNextPage()}
        onPresetChange={setPreset}
        onReset={resetFilters}
        onValuesChange={setDraft}
        preset={preset}
        publications={publications}
        values={draft}
      />

      {(publicationQuery.isError || distributorQuery.isError || seriesQuery.isError) && (
        <p className="text-sm text-amber-800" role="status">
          Some publication or distributor names could not be loaded; report totals are still available.
          <Button
            className="ml-2"
            onClick={() => void Promise.all([
              publicationQuery.refetch(),
              distributorQuery.refetch(),
              seriesQuery.refetch(),
            ])}
            size="sm"
            variant="outline"
          >
            Retry party lists
          </Button>
        </p>
      )}

      {reportQuery.isLoading ? (
        <div className="space-y-5">
          <TableSkeleton columns={4} rows={2} />
          <TableSkeleton columns={6} rows={5} />
        </div>
      ) : !reportQuery.data || !viewData ? (
        <EmptyState
          action={
            <Button onClick={() => void reportQuery.refetch()} variant="outline">
              <RefreshCw aria-hidden="true" />
              Retry
            </Button>
          }
          description="Reports could not be loaded. Check your connection and retry."
          icon={FileBarChart}
          title="Unable to load reports"
        />
      ) : (
        <div className="report-print-area space-y-5">
          {reportQuery.isError && (
            <p className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950 print:hidden" role="status">
              The latest refresh failed. Showing the last loaded report.
              <Button className="ml-2" onClick={() => void reportQuery.refetch()} size="sm" variant="outline">
                Retry
              </Button>
            </p>
          )}
          <div className="hidden print:block">
            <h2 className="text-xl font-semibold">Financial report</h2>
            <p className="text-sm">
              Period: {appliedFilters.start_date ?? "All time"} to {appliedFilters.end_date ?? "Current"}
            </p>
            <p className="text-sm">Report: {tabs.find((tab) => tab.id === activeTab)?.label}</p>
          </div>

          <div className="flex flex-wrap gap-2 border-b border-slate-200 print:hidden" onKeyDown={handleTabKeyDown} role="tablist" aria-label="Financial report">
            {tabs.map((tab) => (
              <button
                aria-controls="report-panel"
                aria-selected={activeTab === tab.id}
                className={`border-b-2 px-3 py-2 text-sm font-medium ${activeTab === tab.id ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"}`}
                id={`report-tab-${tab.id}`}
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                role="tab"
                tabIndex={activeTab === tab.id ? 0 : -1}
                type="button"
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div aria-labelledby={`report-tab-${activeTab}`} id="report-panel" role="tabpanel">
          {activeTab === "overview" && (
            <>
              <ReportKpiRow summary={reportQuery.data.summary} />
              {(appliedFilters.publication_id || appliedFilters.distributor_id || appliedFilters.series_id) && (
                <p className="rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-950">
                  Dashboard KPIs are system-wide because the backend summary endpoint supports dates only. Party and series filters scope the breakdowns below.
                </p>
              )}
              <p className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">
                The backend has no monthly/publication report, aging, or export endpoint. Those breakdowns use paginated invoice/payment data; CSV and PDF printing are generated in the browser. Receivables and payables are current balances, and payments are not allocated to invoices.
              </p>
              <ReportsCharts monthly={viewData.monthly} outstanding={viewData.outstanding} />
              <section className="space-y-3">
                <h2 className="text-lg font-semibold">Monthly purchase and sales summary</h2>
                <ReportDataTable
                  columns={monthlyColumns}
                  emptyMessage="No monthly invoice totals match the selected filters."
                  footerCells={[
                    "Totals",
                    moneyCell(sumReportValues(viewData.monthly.map((row) => row.purchases))),
                    moneyCell(sumReportValues(viewData.monthly.map((row) => row.sales))),
                    moneyCell(sumReportValues(viewData.monthly.map((row) => row.margin))),
                  ]}
                  rowId={(row) => row.month}
                  rows={viewData.monthly}
                />
              </section>
            </>
          )}

          {activeTab === "publications" && (
            <section className="space-y-3">
              <p className="text-sm text-muted-foreground">
                Purchases and discounts use confirmed invoices for the selected period. A series filter includes source purchase invoices linked to sales in that series. Payments made are party-ledger payments in that period; current balance is all-time and not invoice-allocated.
              </p>
              <ReportDataTable
                columns={publicationColumns}
                emptyMessage="No confirmed purchase invoices match the selected period."
                footerCells={[
                  "Totals",
                  countCell(viewData.publications.reduce((sum, row) => sum + row.invoice_count, 0)),
                  moneyCell(sumReportValues(viewData.publications.map((row) => row.total_purchases))),
                  moneyCell(sumReportValues(viewData.publications.map((row) => row.total_discounts))),
                  moneyCell(sumReportValues(viewData.publications.map((row) => row.payments_made))),
                  moneyCell(sumReportValues(viewData.publications.map((row) => row.current_payable))),
                ]}
                rowId={(row) => row.publication_id}
                rows={viewData.publications}
              />
            </section>
          )}

          {activeTab === "distributors" && (
            <section className="space-y-3">
              <p className="text-sm text-muted-foreground">
                Sales and margin come from the backend profit report for the selected period. Payments received are party-ledger totals, not invoice allocations; receivable balances are current.
              </p>
              <ReportDataTable
                columns={distributorColumns}
                emptyMessage="No distributor sales match the selected period."
                footerCells={[
                  "Totals",
                  countCell(viewData.distributors.reduce((sum, row) => sum + row.invoice_count, 0)),
                  moneyCell(sumReportValues(viewData.distributors.map((row) => row.total_sales))),
                  moneyCell(sumReportValues(viewData.distributors.map((row) => row.total_margin))),
                  moneyCell(sumReportValues(viewData.distributors.map((row) => row.payments_received))),
                  moneyCell(sumReportValues(viewData.distributors.map((row) => row.current_receivable))),
                ]}
                rowId={(row) => row.distributor_id}
                rows={viewData.distributors}
              />
            </section>
          )}

          {activeTab === "outstanding" && (
            <section className="space-y-3">
              <p className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">
                The backend returns current distributor ledger balances only. It does not expose invoice-level unpaid amounts or aging buckets; this is not an aging report. Date, publication, and series filters do not affect these balances; the distributor filter does.
              </p>
              <ReportDataTable
                columns={outstandingColumns}
                emptyMessage="No positive distributor receivable balances were returned."
                footerCells={[
                  "Totals",
                  moneyCell(sumReportValues(viewData.outstanding.map((row) => row.total_debit))),
                  moneyCell(sumReportValues(viewData.outstanding.map((row) => row.total_credit))),
                  moneyCell(sumReportValues(viewData.outstanding.map((row) => row.balance))),
                ]}
                rowId={(row) => row.party_id}
                rows={viewData.outstanding}
              />
            </section>
          )}
          </div>
        </div>
      )}
    </section>
  )
}
