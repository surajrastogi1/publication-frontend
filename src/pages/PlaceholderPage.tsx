import type { LucideIcon } from "lucide-react"
import { EmptyState } from "@/components/common/EmptyState"
import { PageHeader } from "@/components/common/PageHeader"

interface PlaceholderPageProps {
  title: string
  description: string
  icon: LucideIcon
}

export function PlaceholderPage({ title, description, icon }: PlaceholderPageProps) {
  return (
    <section className="space-y-6">
      <PageHeader title={title} description={description} />
      <div className="rounded-xl border border-slate-200 bg-white">
        <EmptyState
          description="This section is ready for its feature workflow in a later phase."
          icon={icon}
          title={`${title} is coming soon`}
        />
      </div>
    </section>
  )
}
