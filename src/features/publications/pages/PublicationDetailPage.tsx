import { useState } from "react"
import { useParams, Link } from "react-router-dom"
import { ArrowLeft, Pencil, Power, RefreshCw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/card"
import { ConfirmDialog } from "@/components/common/ConfirmDialog"
import { EmptyState } from "@/components/common/EmptyState"
import { PageHeader } from "@/components/common/PageHeader"
import { CardSkeleton } from "@/components/common/LoadingSkeleton"
import { StatusBadge } from "@/components/common/StatusBadge"
import { PublicationFormDialog } from "@/features/publications/components/PublicationFormDialog"
import { PublicationRelatedSections } from "@/features/publications/components/PublicationRelatedSections"
import {
  useDeactivatePublication,
  usePublication,
  useUpdatePublication,
} from "@/features/publications/hooks/usePublications"

function formatDateTime(value: string) {
  const date = new Date(value)
  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })
}

export function PublicationDetailPage() {
  const { publicationId = "" } = useParams()
  const publicationQuery = usePublication(publicationId)
  const updateMutation = useUpdatePublication()
  const deactivateMutation = useDeactivatePublication()
  const [formOpen, setFormOpen] = useState(false)
  const [confirmDeactivate, setConfirmDeactivate] = useState(false)
  const publication = publicationQuery.data

  if (publicationQuery.isLoading) {
    return (
      <section className="space-y-6">
        <PageHeader title="Publication details" />
        <CardSkeleton />
      </section>
    )
  }

  if (!publication) {
    return (
      <section className="space-y-6">
        <PageHeader title="Publication details" />
        <Card className="border border-slate-200 shadow-none">
          <CardContent className="pt-6">
            <EmptyState
              action={
                <div className="flex gap-2">
                  <Button render={<Link to="/publications" />} variant="outline">
                    <ArrowLeft aria-hidden="true" />
                    Publications
                  </Button>
                  <Button onClick={() => void publicationQuery.refetch()} variant="outline">
                    <RefreshCw aria-hidden="true" />
                    Retry
                  </Button>
                </div>
              }
              description="This publication could not be loaded. It may have been removed or the connection may have failed."
              title="Unable to load publication"
            />
          </CardContent>
        </Card>
      </section>
    )
  }

  const handleSave = async (payload: Parameters<typeof updateMutation.mutateAsync>[0]["payload"]) => {
    await updateMutation.mutateAsync({ publicationId, payload })
  }

  const detailItems = [
    ["Contact person", publication.contact_person],
    ["Phone", publication.phone],
    ["Email", publication.email],
    ["GSTIN", publication.gstin],
    ["Address", publication.address],
    ["Created", formatDateTime(publication.created_at)],
    ["Last updated", formatDateTime(publication.updated_at)],
  ] as const

  return (
    <section className="space-y-6">
      <PageHeader
        title={publication.name}
        description="Publication contact and billing information."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={publication.is_active ? "active" : "inactive"} />
            <Button render={<Link to="/publications" />} variant="outline">
              <ArrowLeft aria-hidden="true" />
              Back
            </Button>
            <Button onClick={() => setFormOpen(true)} variant="outline">
              <Pencil aria-hidden="true" />
              Edit
            </Button>
            {publication.is_active && (
              <Button
                onClick={() => setConfirmDeactivate(true)}
                variant="destructive"
              >
                <Power aria-hidden="true" />
                Deactivate
              </Button>
            )}
          </div>
        }
      />

      <Card className="border border-slate-200 shadow-none">
        <CardHeader>
          <CardTitle>Publication overview</CardTitle>
        </CardHeader>
        <CardContent>
          <dl className="grid gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
            {detailItems.map(([label, value]) => (
              <div className="min-w-0 space-y-1" key={label}>
                <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  {label}
                </dt>
                <dd className="break-words text-sm text-foreground">{value || "—"}</dd>
              </div>
            ))}
            <div className="space-y-1">
              <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Status</dt>
              <dd><StatusBadge status={publication.is_active ? "active" : "inactive"} /></dd>
            </div>
          </dl>
        </CardContent>
      </Card>

      <PublicationRelatedSections
        publicationId={publication.id}
        publicationName={publication.name}
      />

      <PublicationFormDialog
        key={`${publication.id}-${formOpen}`}
        onOpenChange={setFormOpen}
        onSubmit={handleSave}
        open={formOpen}
        publication={publication}
      />

      <ConfirmDialog
        confirmLabel="Deactivate publication"
        description={`Deactivate ${publication.name}? It will remain available for reference but be excluded from active workflows.`}
        isLoading={deactivateMutation.isPending}
        onConfirm={() => {
          deactivateMutation.mutate(publication.id, {
            onSuccess: () => setConfirmDeactivate(false),
          })
        }}
        onOpenChange={(open) => {
          if (!open && !deactivateMutation.isPending) setConfirmDeactivate(false)
        }}
        open={confirmDeactivate}
        title="Deactivate publication"
        variant="destructive"
      />
    </section>
  )
}
