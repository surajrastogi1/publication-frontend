import { useState, type FormEvent } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/card"
import { Input } from "@/components/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/select"
import type { Distributor } from "@/features/distributors/types/distributor.types"
import type { Publication } from "@/features/publications/types/publication.types"
import type { Series } from "@/features/series/types/series.types"

const ALL_PARTIES = "__all_parties__"

export type ReportDatePreset =
  | "this_month"
  | "last_month"
  | "this_quarter"
  | "this_year"
  | "custom"

export interface ReportFilterValues {
  start_date: string
  end_date: string
  publication_id: string
  distributor_id: string
  series_id: string
}

interface ReportFiltersBarProps {
  values: ReportFilterValues
  preset: ReportDatePreset
  publications: Publication[]
  distributors: Distributor[]
  series: Series[]
  isLoadingParties: boolean
  hasMorePublications: boolean
  hasMoreDistributors: boolean
  hasMoreSeries: boolean
  isLoadingMorePublications: boolean
  isLoadingMoreDistributors: boolean
  isLoadingMoreSeries: boolean
  onValuesChange: (values: ReportFilterValues) => void
  onPresetChange: (preset: ReportDatePreset) => void
  onApply: () => void
  onReset: () => void
  onLoadMorePublications: () => void
  onLoadMoreDistributors: () => void
  onLoadMoreSeries: () => void
}

function formatLocalDate(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`
}

function getDateRange(preset: Exclude<ReportDatePreset, "custom">) {
  const now = new Date()
  const today = formatLocalDate(now)

  if (preset === "this_month") {
    return { start_date: formatLocalDate(new Date(now.getFullYear(), now.getMonth(), 1)), end_date: today }
  }
  if (preset === "last_month") {
    return {
      start_date: formatLocalDate(new Date(now.getFullYear(), now.getMonth() - 1, 1)),
      end_date: formatLocalDate(new Date(now.getFullYear(), now.getMonth(), 0)),
    }
  }
  if (preset === "this_quarter") {
    const quarterStartMonth = Math.floor(now.getMonth() / 3) * 3
    return { start_date: formatLocalDate(new Date(now.getFullYear(), quarterStartMonth, 1)), end_date: today }
  }
  return { start_date: `${now.getFullYear()}-01-01`, end_date: today }
}

const presets: { value: ReportDatePreset; label: string }[] = [
  { value: "this_month", label: "This month" },
  { value: "last_month", label: "Last month" },
  { value: "this_quarter", label: "This quarter" },
  { value: "this_year", label: "This year" },
  { value: "custom", label: "Custom" },
]

export function ReportFiltersBar({
  values,
  preset,
  publications,
  distributors,
  series,
  isLoadingParties,
  hasMorePublications,
  hasMoreDistributors,
  hasMoreSeries,
  isLoadingMorePublications,
  isLoadingMoreDistributors,
  isLoadingMoreSeries,
  onValuesChange,
  onPresetChange,
  onApply,
  onReset,
  onLoadMorePublications,
  onLoadMoreDistributors,
  onLoadMoreSeries,
}: ReportFiltersBarProps) {
  const [dateError, setDateError] = useState("")

  const choosePreset = (nextPreset: ReportDatePreset) => {
    onPresetChange(nextPreset)
    if (nextPreset !== "custom") {
      onValuesChange({ ...values, ...getDateRange(nextPreset) })
    }
  }

  const apply = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (values.start_date && values.end_date && values.start_date > values.end_date) {
      setDateError("The start date must be on or before the end date.")
      return
    }
    setDateError("")
    onApply()
  }

  return (
    <Card className="border border-slate-200 shadow-none print:hidden">
      <CardContent className="space-y-4 pt-5">
        <form className="space-y-4" onSubmit={apply}>
          <div className="flex flex-wrap gap-2" aria-label="Quick date range" role="group">
            {presets.map((item) => (
              <Button
                aria-pressed={preset === item.value}
                key={item.value}
                onClick={() => choosePreset(item.value)}
                size="sm"
                type="button"
                variant={preset === item.value ? "default" : "outline"}
              >
                {item.label}
              </Button>
            ))}
          </div>
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-[minmax(9rem,0.7fr)_minmax(9rem,0.7fr)_minmax(12rem,1fr)_minmax(12rem,1fr)_minmax(12rem,1fr)_auto_auto] md:items-end">
            <div className="space-y-1.5">
              <label className="text-sm font-medium" htmlFor="report-start-date">From</label>
              <Input
                id="report-start-date"
                onChange={(event) => {
                  onPresetChange("custom")
                  onValuesChange({ ...values, start_date: event.target.value })
                }}
                type="date"
                value={values.start_date}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium" htmlFor="report-end-date">To</label>
              <Input
                id="report-end-date"
                onChange={(event) => {
                  onPresetChange("custom")
                  onValuesChange({ ...values, end_date: event.target.value })
                }}
                type="date"
                value={values.end_date}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium" htmlFor="report-publication">Publication</label>
              <Select
                onValueChange={(value) => onValuesChange({
                  ...values,
                  publication_id: value === ALL_PARTIES ? "" : value ?? "",
                  series_id: "",
                })}
                value={values.publication_id || ALL_PARTIES}
              >
                <SelectTrigger className="w-full" id="report-publication">
                  <SelectValue placeholder="All publications" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={ALL_PARTIES}>All publications</SelectItem>
                  {publications.map((publication) => (
                    <SelectItem key={publication.id} value={publication.id}>{publication.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {hasMorePublications && (
                <Button
                  disabled={isLoadingMorePublications}
                  onClick={onLoadMorePublications}
                  size="sm"
                  type="button"
                  variant="outline"
                >
                  {isLoadingMorePublications ? "Loading..." : "Load more publications"}
                </Button>
              )}
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium" htmlFor="report-series">Series</label>
              <Select
                onValueChange={(value) => onValuesChange({
                  ...values,
                  series_id: value === ALL_PARTIES ? "" : value ?? "",
                })}
                value={values.series_id || ALL_PARTIES}
              >
                <SelectTrigger className="w-full" id="report-series">
                  <SelectValue placeholder="All series" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={ALL_PARTIES}>All series</SelectItem>
                  {series.map((item) => (
                    <SelectItem key={item.id} value={item.id}>{item.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {hasMoreSeries && (
                <Button
                  disabled={isLoadingMoreSeries}
                  onClick={onLoadMoreSeries}
                  size="sm"
                  type="button"
                  variant="outline"
                >
                  {isLoadingMoreSeries ? "Loading..." : "Load more series"}
                </Button>
              )}
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium" htmlFor="report-distributor">Distributor</label>
              <Select
                onValueChange={(value) => onValuesChange({
                  ...values,
                  distributor_id: value === ALL_PARTIES ? "" : value ?? "",
                })}
                value={values.distributor_id || ALL_PARTIES}
              >
                <SelectTrigger className="w-full" id="report-distributor">
                  <SelectValue placeholder="All distributors" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={ALL_PARTIES}>All distributors</SelectItem>
                  {distributors.map((distributor) => (
                    <SelectItem key={distributor.id} value={distributor.id}>{distributor.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {hasMoreDistributors && (
                <Button
                  disabled={isLoadingMoreDistributors}
                  onClick={onLoadMoreDistributors}
                  size="sm"
                  type="button"
                  variant="outline"
                >
                  {isLoadingMoreDistributors ? "Loading..." : "Load more distributors"}
                </Button>
              )}
            </div>
            <Button disabled={isLoadingParties} type="submit">Apply filters</Button>
            <Button onClick={() => {
              setDateError("")
              onPresetChange("custom")
              onReset()
            }} type="button" variant="outline">
              Reset
            </Button>
          </div>
          {dateError && <p className="text-sm text-destructive" role="alert">{dateError}</p>}
          {isLoadingParties && <p className="text-xs text-muted-foreground">Loading publication and distributor filters...</p>}
        </form>
      </CardContent>
    </Card>
  )
}
