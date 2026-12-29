import { useState, type ReactNode } from "react"
import { MoreHorizontal, Eye, Pencil, Power } from "lucide-react"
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
import { useDeactivatePublication } from "@/features/publications/hooks/usePublications"
import type { Publication } from "@/features/publications/types/publication.types"

interface PublicationsTableProps {
  publications: Publication[]
  emptyState?: ReactNode
  isLoading?: boolean
  onEdit: (publication: Publication) => void
}

export function PublicationsTable({
  publications,
  emptyState,
  isLoading = false,
  onEdit,
}: PublicationsTableProps) {
  const navigate = useNavigate()
  const deactivate = useDeactivatePublication()
  const [publicationToDeactivate, setPublicationToDeactivate] = useState<Publication | null>(null)

  const columns: DataTableColumn<Publication>[] = [
    {
      header: "Publication",
      cell: (publication) => (
        <span className="font-medium text-foreground">{publication.name}</span>
      ),
    },
    {
      header: "Contact person",
      cell: (publication) => publication.contact_person || "—",
    },
    {
      header: "Email",
      cell: (publication) => publication.email || "—",
    },
    {
      header: "Phone",
      cell: (publication) => publication.phone || "—",
    },
    {
      header: "GSTIN",
      cell: (publication) => publication.gstin || "—",
    },
    {
      header: "Status",
      cell: (publication) => (
        <StatusBadge status={publication.is_active ? "active" : "inactive"} />
      ),
    },
    {
      header: "",
      className: "w-12 text-right",
      cell: (publication) => (
        <DropdownMenu>
          <DropdownMenuTrigger
            aria-label={`Actions for ${publication.name}`}
            className="inline-flex size-8 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <MoreHorizontal aria-hidden="true" className="size-4" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => navigate(`/publications/${publication.id}`)}>
              <Eye aria-hidden="true" />
              View details
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onEdit(publication)}>
              <Pencil aria-hidden="true" />
              Edit
            </DropdownMenuItem>
            {publication.is_active && (
              <DropdownMenuItem
                className="text-destructive focus:text-destructive"
                onClick={() => setPublicationToDeactivate(publication)}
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
          data={publications}
          emptyMessage="No publications have been added yet."
          emptyState={emptyState}
          getRowId={(publication) => publication.id}
          isLoading={isLoading}
        />
      </div>
      <ConfirmDialog
        confirmLabel="Deactivate publication"
        description={
          publicationToDeactivate
            ? `Deactivate ${publicationToDeactivate.name}? It will remain available for reference but be excluded from active workflows.`
            : "Deactivate this publication?"
        }
        isLoading={deactivate.isPending}
        onConfirm={() => {
          if (publicationToDeactivate) {
            deactivate.mutate(publicationToDeactivate.id, {
              onSuccess: () => setPublicationToDeactivate(null),
            })
          }
        }}
        onOpenChange={(open) => {
          if (!open && !deactivate.isPending) setPublicationToDeactivate(null)
        }}
        open={publicationToDeactivate !== null}
        title="Deactivate publication"
        variant="destructive"
      />
    </>
  )
}
