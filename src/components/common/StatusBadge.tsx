import { Badge } from "@/components/badge"
import { cn } from "cn"

export type StatusVariant =
  | "paid"
  | "partial"
  | "pending"
  | "overdue"
  | "confirmed"
  | "draft"
  | "extracted"
  | "reviewed"
  | "failed"
  | "active"
  | "inactive"

type StatusBadgeProps = {
  status: StatusVariant
  className?: string
}

const statusStyles: Record<StatusVariant, string> = {
  paid: "border-emerald-200 bg-emerald-50 text-emerald-700",
  partial: "border-blue-200 bg-blue-50 text-blue-700",
  pending: "border-amber-200 bg-amber-50 text-amber-700",
  overdue: "border-red-200 bg-red-50 text-red-700",
  confirmed: "border-indigo-200 bg-indigo-50 text-indigo-700",
  draft: "border-slate-200 bg-slate-100 text-slate-700",
  extracted: "border-violet-200 bg-violet-50 text-violet-700",
  reviewed: "border-blue-200 bg-blue-50 text-blue-700",
  failed: "border-red-200 bg-red-50 text-red-700",
  active: "border-emerald-200 bg-emerald-50 text-emerald-700",
  inactive: "border-slate-200 bg-slate-100 text-slate-700",
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  return (
    <Badge variant="outline" className={cn("capitalize", statusStyles[status], className)}>
      {status}
    </Badge>
  )
}
