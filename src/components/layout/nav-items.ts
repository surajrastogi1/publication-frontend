import {
  BarChart3,
  BookOpen,
  BookText,
  CreditCard,
  FileText,
  FileUp,
  Layers,
  LayoutDashboard,
  Percent,
  Receipt,
  Users,
  type LucideIcon,
} from "lucide-react"

export interface NavItem {
  label: string
  href: string
  icon: LucideIcon
}

export interface NavGroup {
  label: string
  items: NavItem[]
}

export const navGroups: NavGroup[] = [
  {
    label: "Overview",
    items: [{ label: "Dashboard", href: "/dashboard", icon: LayoutDashboard }],
  },
  {
    label: "Master Data",
    items: [
      { label: "Publications", href: "/publications", icon: BookOpen },
      { label: "Distributors", href: "/distributors", icon: Users },
      { label: "Series", href: "/series", icon: Layers },
    ],
  },
  {
    label: "Invoices & Billing",
    items: [
      { label: "Upload Invoice PDF", href: "/invoices/upload", icon: FileUp },
      { label: "Purchase Invoices", href: "/invoices/purchase", icon: FileText },
      { label: "Sales Invoices", href: "/invoices/sales", icon: Receipt },
    ],
  },
  {
    label: "Financials",
    items: [
      { label: "Ledgers", href: "/ledgers", icon: BookText },
      { label: "Payments", href: "/payments", icon: CreditCard },
      { label: "Discounts & Margins", href: "/discounts", icon: Percent },
      { label: "Reports", href: "/reports", icon: BarChart3 },
    ],
  },
]
