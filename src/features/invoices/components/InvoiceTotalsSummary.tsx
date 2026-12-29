import { Card, CardContent, CardHeader, CardTitle } from "@/components/card"
import {
  calculateInvoiceTotals,
  formatCentsAsInr,
  type InvoicePreviewLine,
} from "@/features/invoices/utils/invoice-totals"

export function InvoiceTotalsSummary({
  items,
  taxAmount,
}: {
  items: InvoicePreviewLine[]
  taxAmount: string
}) {
  const totals = calculateInvoiceTotals(items, taxAmount)
  const rows = [
    ["Subtotal", totals.subtotal],
    ["Total discount", totals.discount],
    ["Tax / GST", totals.tax],
    ["Grand total", totals.total],
  ] as const

  return (
    <Card className="border border-slate-200 bg-slate-50 shadow-none">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm">Invoice totals preview</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {rows.map(([label, value], index) => (
          <div
            className={`flex items-center justify-between gap-4 ${
              index === rows.length - 1
                ? "border-t border-slate-200 pt-2 font-semibold text-slate-900"
                : "text-sm text-muted-foreground"
            }`}
            key={label}
          >
            <span>{label}</span>
            <span className="tabular-nums">{formatCentsAsInr(value)}</span>
          </div>
        ))}
        <p className="pt-1 text-xs text-muted-foreground">
          Preview only. The backend recalculates and saves authoritative invoice totals.
        </p>
      </CardContent>
    </Card>
  )
}
