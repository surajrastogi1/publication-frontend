import { useNavigate } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { EmptyState } from "@/components/common/EmptyState"
import { PageHeader } from "@/components/common/PageHeader"
import { CircleHelp } from "lucide-react"

export function NotFoundPage() {
  const navigate = useNavigate()

  return (
    <section className="space-y-6">
      <PageHeader title="Page not found" description="The page you requested does not exist." />
      <div className="rounded-xl border border-slate-200 bg-white">
        <EmptyState
          action={
            <Button onClick={() => navigate("/dashboard", { replace: true })}>
              Back to dashboard
            </Button>
          }
          description="Check the address or return to the dashboard to continue."
          icon={CircleHelp}
          title="We couldn't find that page"
        />
      </div>
    </section>
  )
}
