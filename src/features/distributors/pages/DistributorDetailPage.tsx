import { useState } from "react"
import { Link, useParams } from "react-router-dom"
import { ArrowLeft, Pencil, Power, RefreshCw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/card"
import { ConfirmDialog } from "@/components/common/ConfirmDialog"
import { EmptyState } from "@/components/common/EmptyState"
import { PageHeader } from "@/components/common/PageHeader"
import { CardSkeleton } from "@/components/common/LoadingSkeleton"
import { StatusBadge } from "@/components/common/StatusBadge"
import { DistributorFormDialog } from "@/features/distributors/components/DistributorFormDialog"
import { DistributorRelatedSections } from "@/features/distributors/components/DistributorRelatedSections"
import {
  useDeactivateDistributor,
  useDistributor,
  useUpdateDistributor,
} from "@/features/distributors/hooks/useDistributors"

function formatDateTime(value: string) {
  const date = new Date(value)
  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })
}

export function DistributorDetailPage() {
  const { distributorId = "" } = useParams()
  const distributorQuery = useDistributor(distributorId)
  const updateMutation = useUpdateDistributor()
  const deactivateMutation = useDeactivateDistributor()
  const [formOpen, setFormOpen] = useState(false)
  const [confirmDeactivate, setConfirmDeactivate] = useState(false)
  const distributor = distributorQuery.data

  if (distributorQuery.isLoading) {
    return (
      <section className="space-y-6">
        <PageHeader title="Distributor details" />
        <CardSkeleton />
      </section>
    )
  }

  if (!distributor) {
    return (
      <section className="space-y-6">
        <PageHeader title="Distributor details" />
        <Card className="border border-slate-200 shadow-none">
          <CardContent className="pt-6">
            <EmptyState
              action={
                <div className="flex gap-2">
                  <Button render={<Link to="/distributors" />} variant="outline">
                    <ArrowLeft aria-hidden="true" />
                    Distributors
                  </Button>
                  <Button onClick={() => void distributorQuery.refetch()} variant="outline">
                    <RefreshCw aria-hidden="true" />
                    Retry
                  </Button>
                </div>
              }
              description="This distributor could not be loaded. It may no longer exist or the connection may have failed."
              title="Unable to load distributor"
            />
          </CardContent>
        </Card>
      </section>
    )
  }

  const handleSave = async (payload: Parameters<typeof updateMutation.mutateAsync>[0]["payload"]) => {
    await updateMutation.mutateAsync({ distributorId, payload })
  }

  const detailItems = [
    ["Business name", distributor.business_name],
    ["Phone", distributor.phone],
    ["Email", distributor.email],
    ["GSTIN", distributor.gstin],
    ["City", distributor.city],
    ["State", distributor.state],
    ["Address", distributor.address],
    ["Created", formatDateTime(distributor.created_at)],
    ["Last updated", formatDateTime(distributor.updated_at)],
  ] as const

  return (
    <section className="space-y-6">
      <PageHeader
        title={distributor.name}
        description="Distributor contact, sales, and ledger information."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={distributor.is_active ? "active" : "inactive"} />
            <Button render={<Link to="/distributors" />} variant="outline">
              <ArrowLeft aria-hidden="true" />
              Back
            </Button>
            <Button onClick={() => setFormOpen(true)} variant="outline">
              <Pencil aria-hidden="true" />
              Edit
            </Button>
            {distributor.is_active && (
              <Button onClick={() => setConfirmDeactivate(true)} variant="destructive">
                <Power aria-hidden="true" />
                Deactivate
              </Button>
            )}
          </div>
        }
      />

      <Card className="border border-slate-200 shadow-none">
        <CardHeader>
          <CardTitle>Distributor overview</CardTitle>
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
              <dd><StatusBadge status={distributor.is_active ? "active" : "inactive"} /></dd>
            </div>
          </dl>
        </CardContent>
      </Card>

      <DistributorRelatedSections distributorId={distributor.id} />

      <DistributorFormDialog
        key={`${distributor.id}-${formOpen}`}
        onOpenChange={setFormOpen}
        onSubmit={handleSave}
        open={formOpen}
        distributor={distributor}
      />

      <ConfirmDialog
        confirmLabel="Deactivate distributor"
        description={`Deactivate ${distributor.name}? It will remain available for reference but be excluded from active workflows.`}
        isLoading={deactivateMutation.isPending}
        onConfirm={() => {
          deactivateMutation.mutate(distributor.id, {
            onSuccess: () => setConfirmDeactivate(false),
          })
        }}
        onOpenChange={(open) => {
          if (!open && !deactivateMutation.isPending) setConfirmDeactivate(false)
        }}
        open={confirmDeactivate}
        title="Deactivate distributor"
        variant="destructive"
      />
    </section>
  )
}
