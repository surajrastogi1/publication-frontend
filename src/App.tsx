import { lazy, Suspense } from "react"
import { Navigate, Route, Routes } from "react-router-dom"
import { CardSkeleton } from "@/components/common/LoadingSkeleton"
import { AppLayout } from "@/components/layout/AppLayout"
import { navGroups } from "@/components/layout/nav-items"
import { LoginPage } from "@/features/auth/pages/LoginPage"
import { UnauthorizedPage } from "@/features/auth/pages/UnauthorizedPage"
import { NotFoundPage } from "@/pages/NotFoundPage"
import { PlaceholderPage } from "@/pages/PlaceholderPage"
import { PublicationDetailPage } from "@/features/publications/pages/PublicationDetailPage"
import { PublicationsPage } from "@/features/publications/pages/PublicationsPage"
import { ProtectedRoute } from "@/routes/ProtectedRoute"
import { PublicOnlyRoute } from "@/routes/PublicOnlyRoute"

const DashboardPage = lazy(() =>
  import("@/features/dashboard/pages/DashboardPage")
    .then((module) => ({ default: module.DashboardPage }))
)

const pageDescriptions: Record<string, string> = {
  "/dashboard": "Overview of publication billing activity.",
  "/publications": "Manage the publications whose invoices and titles you track.",
  "/distributors": "Manage distributor accounts and their billing details.",
  "/series": "Organize books and invoices by series.",
  "/invoices/upload": "Upload and review original publication invoice PDFs.",
  "/invoices/purchase": "Review publication purchase invoices.",
  "/invoices/sales": "Review distributor sales invoices.",
  "/ledgers": "Review publication payables and distributor receivables.",
  "/payments": "Record and review payments.",
  "/reports": "Review billing and ledger reports.",
}

const pages = navGroups.flatMap((group) => group.items)
  .filter((page) => page.href !== "/dashboard" && page.href !== "/publications")

function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route element={<PublicOnlyRoute />}>
        <Route path="/login" element={<LoginPage />} />
      </Route>
      <Route path="/unauthorized" element={<UnauthorizedPage />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route
            path="dashboard"
            element={
              <Suspense fallback={<CardSkeleton />}>
                <DashboardPage />
              </Suspense>
            }
          />
          <Route path="publications" element={<PublicationsPage />} />
          <Route path="publications/:publicationId" element={<PublicationDetailPage />} />
          {pages.map((page) => (
            <Route
              element={
                <PlaceholderPage
                  description={pageDescriptions[page.href]}
                  icon={page.icon}
                  title={page.label}
                />
              }
              key={page.href}
              path={page.href.slice(1)}
            />
          ))}
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Route>
    </Routes>
  )
}

export default App
