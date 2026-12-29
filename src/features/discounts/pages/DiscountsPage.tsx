import { AlertTriangle } from "lucide-react"
import { Card, CardContent } from "@/components/card"
import { PageHeader } from "@/components/common/PageHeader"
import { MarginCalculatorWidget } from "@/features/discounts/components/MarginCalculatorWidget"

export function DiscountsPage() {
  return (
    <section className="space-y-6">
      <PageHeader
        description="Preview sale pricing and gross margin using the backend calculation."
        title="Discounts & Margins"
      />

      <Card className="border border-amber-200 bg-amber-50/70 shadow-none">
        <CardContent className="flex items-start gap-3 pt-4 text-sm text-amber-950">
          <AlertTriangle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          <p>
            Discount-rule management is not available in the current backend. Rates entered below are temporary preview inputs; they are not saved or assigned to a distributor or series.
          </p>
        </CardContent>
      </Card>

      <MarginCalculatorWidget />
    </section>
  )
}
