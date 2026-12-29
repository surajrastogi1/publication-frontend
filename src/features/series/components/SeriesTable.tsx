import { useState, type ReactNode } from "react"
import { MoreHorizontal, Pencil, Power, UserRoundPlus } from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/dropdown-menu"
import { ConfirmDialog } from "@/components/common/ConfirmDialog"
import { StatusBadge } from "@/components/common/StatusBadge"
import { DataTable, type DataTableColumn } from "@/components/tables/DataTable"
import { useDeactivateSeries } from "@/features/series/hooks/useSeries"
import { AssignDistributorDialog } from "@/features/series/components/AssignDistributorDialog"
import type { Series } from "@/features/series/types/series.types"

interface SeriesTableProps {
  series: Series[]
  publicationNames: Map<string, string>
  emptyState?: ReactNode
  isLoading?: boolean
  onEdit: (series: Series) => void
}

export function SeriesTable({
  series,
  publicationNames,
  emptyState,
  isLoading = false,
  onEdit,
}: SeriesTableProps) {
  const deactivate = useDeactivateSeries()
  const [seriesToDeactivate, setSeriesToDeactivate] = useState<Series | null>(null)
  const [seriesToAssign, setSeriesToAssign] = useState<Series | null>(null)

  const columns: DataTableColumn<Series>[] = [
    {
      header: "Series",
      cell: (item) => (
        <div className="min-w-40">
          <p className="font-medium text-foreground">{item.name}</p>
          {item.description && (
            <p className="max-w-sm truncate text-xs text-muted-foreground">{item.description}</p>
          )}
        </div>
      ),
    },
    {
      header: "Publication",
      cell: (item) => publicationNames.get(item.publication_id) ?? item.publication_id,
    },
    {
      header: "Status",
      cell: (item) => <StatusBadge status={item.is_active ? "active" : "inactive"} />,
    },
    {
      header: "",
      className: "w-12 text-right",
      cell: (item) => (
        <DropdownMenu>
          <DropdownMenuTrigger
            aria-label={`Actions for ${item.name}`}
            className="inline-flex size-8 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <MoreHorizontal aria-hidden="true" className="size-4" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => onEdit(item)}>
              <Pencil aria-hidden="true" />
              Edit
            </DropdownMenuItem>
            {item.is_active && (
              <>
                <DropdownMenuItem onClick={() => setSeriesToAssign(item)}>
                  <UserRoundPlus aria-hidden="true" />
                  Assign distributor
                </DropdownMenuItem>
                <DropdownMenuItem
                  className="text-destructive focus:text-destructive"
                  onClick={() => setSeriesToDeactivate(item)}
                >
                  <Power aria-hidden="true" />
                  Deactivate
                </DropdownMenuItem>
              </>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ]

  return (
    <>
      <div className="overflow-x-auto">
        <DataTable
          columns={columns}
          data={series}
          emptyMessage="No series have been created yet."
          emptyState={emptyState}
          getRowId={(item) => item.id}
          isLoading={isLoading}
        />
      </div>
      <AssignDistributorDialog
        onOpenChange={(open) => {
          if (!open) setSeriesToAssign(null)
        }}
        open={seriesToAssign !== null}
        series={seriesToAssign}
      />
      <ConfirmDialog
        confirmLabel="Deactivate series"
        description={
          seriesToDeactivate
            ? `Deactivate ${seriesToDeactivate.name}? It will remain available for reference but be excluded from active workflows.`
            : "Deactivate this series?"
        }
        isLoading={deactivate.isPending}
        onConfirm={() => {
          if (seriesToDeactivate) {
            deactivate.mutate(seriesToDeactivate.id, {
              onSuccess: () => setSeriesToDeactivate(null),
            })
          }
        }}
        onOpenChange={(open) => {
          if (!open && !deactivate.isPending) setSeriesToDeactivate(null)
        }}
        open={seriesToDeactivate !== null}
        title="Deactivate series"
        variant="destructive"
      />
    </>
  )
}
