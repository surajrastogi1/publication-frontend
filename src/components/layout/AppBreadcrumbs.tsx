import { ChevronRight } from "lucide-react"
import { Link, useLocation } from "react-router-dom"
import { navGroups } from "@/components/layout/nav-items"

interface BreadcrumbItem {
  label: string
  href?: string
}

function humanizeSegment(segment: string) {
  return segment
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ")
}

function getBreadcrumbs(pathname: string): BreadcrumbItem[] {
  if (pathname === "/dashboard") {
    return [{ label: "Dashboard" }]
  }

  const navItem = navGroups.flatMap((group) => group.items)
    .find((item) => item.href === pathname)

  if (pathname.startsWith("/invoices/")) {
    const pageLabel = pathname.startsWith("/invoices/review/")
      ? "Review invoice"
      : navItem?.label ?? humanizeSegment(pathname.split("/").at(-1) ?? "Invoices")
    return [
      { label: "Dashboard", href: "/dashboard" },
      { label: "Invoices" },
      { label: pageLabel },
    ]
  }

  if (pathname.startsWith("/publications/")) {
    return [
      { label: "Dashboard", href: "/dashboard" },
      { label: "Publications", href: "/publications" },
      { label: "Publication details" },
    ]
  }

  if (pathname.startsWith("/distributors/")) {
    return [
      { label: "Dashboard", href: "/dashboard" },
      { label: "Distributors", href: "/distributors" },
      { label: "Distributor details" },
    ]
  }

  const pageLabel = navItem?.label ?? humanizeSegment(pathname.split("/").filter(Boolean).at(-1) ?? "Page")

  return [
    { label: "Dashboard", href: "/dashboard" },
    { label: pageLabel },
  ]
}

export function AppBreadcrumbs() {
  const { pathname } = useLocation()
  const breadcrumbs = getBreadcrumbs(pathname)

  return (
    <nav aria-label="Breadcrumb">
      <ol className="flex items-center gap-1.5 text-sm">
        {breadcrumbs.map((item, index) => (
          <li className="flex min-w-0 items-center gap-1.5" key={`${item.label}-${index}`}>
            {index > 0 && (
              <ChevronRight aria-hidden="true" className="size-4 shrink-0 text-muted-foreground/60" />
            )}
            {item.href ? (
              <Link
                className="truncate text-muted-foreground transition-colors hover:text-foreground"
                to={item.href}
              >
                {item.label}
              </Link>
            ) : (
              <span
                aria-current={index === breadcrumbs.length - 1 ? "page" : undefined}
                className={index === breadcrumbs.length - 1
                  ? "truncate font-medium text-foreground"
                  : "truncate text-muted-foreground"}
              >
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  )
}
