import { Card, CardContent, CardHeader, CardTitle } from "@/components/card"
import type { LedgerPartyType, PartyLedgerSummary } from "@/features/ledgers/types/ledger.types"
import { formatFinancialAmount } from "@/utils/financial-format"

interface LedgerSummaryCardsProps {
  summary: PartyLedgerSummary
  isDateFiltered: boolean
  partyType: LedgerPartyType
}

function isNegativeAmount(value: string | number) {
  return /^-\s*\d/.test(String(value).trim())
}

function isZeroAmount(value: string | number) {
  return /^-?0(?:\.0+)?$/.test(String(value).trim())
}

export function LedgerSummaryCards({
  summary,
  isDateFiltered,
  partyType,
}: LedgerSummaryCardsProps) {
  const negativeBalance = isNegativeAmount(summary.current_balance)
  const balanceClass = negativeBalance
    ? "text-emerald-700"
    : isZeroAmount(summary.current_balance)
      ? "text-slate-700"
      : "text-amber-700"

  return (
    <div className="grid gap-4 sm:grid-cols-3">
      <Card className="border border-slate-200 shadow-none">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">Total debit</CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <p className="text-xl font-semibold tabular-nums">{formatFinancialAmount(summary.total_debit)}</p>
          <p className="mt-1 text-xs text-muted-foreground">Backend aggregate for {partyType} ledger entries.</p>
        </CardContent>
      </Card>
      <Card className="border border-slate-200 shadow-none">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">Total credit</CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <p className="text-xl font-semibold tabular-nums">{formatFinancialAmount(summary.total_credit)}</p>
          <p className="mt-1 text-xs text-muted-foreground">Backend aggregate for {partyType} ledger entries.</p>
        </CardContent>
      </Card>
      <Card className="border border-slate-200 shadow-none">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            {isDateFiltered ? "Net balance in range" : "Current balance"}
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <p className={`text-xl font-semibold tabular-nums ${balanceClass}`}>
            {formatFinancialAmount(summary.current_balance)}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {isDateFiltered
              ? "Calculated from entries in the selected dates; no opening balance is returned."
              : "As calculated by the backend from all ledger entries."}
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
