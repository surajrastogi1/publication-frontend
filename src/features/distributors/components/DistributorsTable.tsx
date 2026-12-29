import { useState, type ReactNode } from "react"
import { Eye, MoreHorizontal, Pencil, Power } from "lucide-react"
import { useNavigate } from "react-router-dom"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/dropdown-menu"
import { ConfirmDialog } from "@/components/common/ConfirmDialog"
import { StatusBadge } from "@/components/common/StatusBadge"
import { DataTable, type DataTableColumn } from "@/components/tables/DataTable"
import { useDeactivateDistributor } from "@/features/distributors/hooks/useDistributors"
import type { Distributor } from "@/features/distributors/types/distributor.types"

interface DistributorsTableProps {
  distributors: Distributor[]
  emptyState?: ReactNode
  isLoading?: boolean
  onEdit: (distributor: Distributor) => void
}

export function DistributorsTable({
  distributors,
  emptyState,
  isLoading = false,
  onEdit,
}: DistributorsTableProps) {
  const navigate = useNavigate()
  const deactivate = useDeactivateDistributor()
  const [distributorToDeactivate, setDistributorToDeactivate] = useState<Distributor | null>(null)

  const columns: DataTableColumn<Distributor>[] = [
    {
      header: "Distributor",
      cell: (distributor) => (
        <div className="min-w-40">
          <p className="font-medium text-foreground">{distributor.name}</p>
          {distributor.business_name && (
            <p className="text-xs text-muted-foreground">{distributor.business_name}</p>
          )}
        </div>
      ),
    },
    {
      header: "Phone",
      cell: (distributor) => distributor.phone || "—",
    },
    {
      header: "Email",
      cell: (distributor) => distributor.email || "—",
    },
    {
      header: "City / State",
      cell: (distributor) => [distributor.city, distributor.state].filter(Boolean).join(", ") || "—",
    },
    {
      header: "Status",
      cell: (distributor) => (
        <StatusBadge status={distributor.is_active ? "active" : "inactive"} />
      ),
    },
    {
      header: "",
      className: "w-12 text-right",
      cell: (distributor) => (
        <DropdownMenu>
          <DropdownMenuTrigger
            aria-label={`Actions for ${distributor.name}`}
            className="inline-flex size-8 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <MoreHorizontal aria-hidden="true" className="size-4" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => navigate(`/distributors/${distributor.id}`)}>
              <Eye aria-hidden="true" />
              View details
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onEdit(distributor)}>
              <Pencil aria-hidden="true" />
              Edit
            </DropdownMenuItem>
            {distributor.is_active && (
              <DropdownMenuItem
                className="text-destructive focus:text-destructive"
                onClick={() => setDistributorToDeactivate(distributor)}
              >
                <Power aria-hidden="true" />
                Deactivate
              </DropdownMenuItem>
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
          data={distributors}
          emptyMessage="No distributors have been added yet."
          emptyState={emptyState}
          getRowId={(distributor) => distributor.id}
          isLoading={isLoading}
        />
      </div>
      <ConfirmDialog
        confirmLabel="Deactivate distributor"
        description={
          distributorToDeactivate
            ? `Deactivate ${distributorToDeactivate.name}? It will remain available for reference but be excluded from active workflows.`
            : "Deactivate this distributor?"
        }
        isLoading={deactivate.isPending}
        onConfirm={() => {
          if (distributorToDeactivate) {
            deactivate.mutate(distributorToDeactivate.id, {
              onSuccess: () => setDistributorToDeactivate(null),
            })
          }
        }}
        onOpenChange={(open) => {
          if (!open && !deactivate.isPending) setDistributorToDeactivate(null)
        }}
        open={distributorToDeactivate !== null}
        title="Deactivate distributor"
        variant="destructive"
      />
    </>
  )
}
