import { lazy, Suspense } from "react"
import { Navigate, Route, Routes } from "react-router-dom"
import { CardSkeleton } from "@/components/common/LoadingSkeleton"
import { AppLayout } from "@/components/layout/AppLayout"
import { navGroups } from "@/components/layout/nav-items"
import { LoginPage } from "@/features/auth/pages/LoginPage"
import { UnauthorizedPage } from "@/features/auth/pages/UnauthorizedPage"
import { NotFoundPage } from "@/pages/NotFoundPage"
import { PlaceholderPage } from "@/pages/PlaceholderPage"
import { DistributorDetailPage } from "@/features/distributors/pages/DistributorDetailPage"
import { DistributorsPage } from "@/features/distributors/pages/DistributorsPage"
import { PublicationDetailPage } from "@/features/publications/pages/PublicationDetailPage"
import { PublicationsPage } from "@/features/publications/pages/PublicationsPage"
import { SeriesPage } from "@/features/series/pages/SeriesPage"
import { InvoiceUploadPage } from "@/features/invoices/pages/InvoiceUploadPage"
import { InvoiceReviewPage } from "@/features/invoices/pages/InvoiceReviewPage"
import { PurchaseInvoicesPage } from "@/features/invoices/pages/PurchaseInvoicesPage"
import { SalesInvoicesPage } from "@/features/invoices/pages/SalesInvoicesPage"
import { CreateSalesInvoicePage } from "@/features/invoices/pages/CreateSalesInvoicePage"
import { SalesInvoiceDetailPage } from "@/features/invoices/pages/SalesInvoiceDetailPage"
import { DiscountsPage } from "@/features/discounts/pages/DiscountsPage"
import { LedgersPage } from "@/features/ledgers/pages/LedgersPage"
import { PaymentsPage } from "@/features/payments/pages/PaymentsPage"
import { ProtectedRoute } from "@/routes/ProtectedRoute"
import { PublicOnlyRoute } from "@/routes/PublicOnlyRoute"

const DashboardPage = lazy(() =>
  import("@/features/dashboard/pages/DashboardPage")
    .then((module) => ({ default: module.DashboardPage }))
)

const ReportsPage = lazy(() =>
  import("@/features/reports/pages/ReportsPage")
    .then((module) => ({ default: module.ReportsPage }))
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
  "/discounts": "Preview sale pricing and gross margins.",
  "/reports": "Review billing and ledger reports.",
}

const pages = navGroups.flatMap((group) => group.items)
  .filter((page) => page.href !== "/dashboard"
    && page.href !== "/publications"
    && page.href !== "/distributors"
    && page.href !== "/series"
    && page.href !== "/invoices/upload"
    && page.href !== "/invoices/purchase"
    && page.href !== "/invoices/sales"
    && page.href !== "/ledgers"
    && page.href !== "/payments"
    && page.href !== "/discounts"
    && page.href !== "/reports")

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
          <Route path="distributors" element={<DistributorsPage />} />
          <Route path="distributors/:distributorId" element={<DistributorDetailPage />} />
          <Route path="series" element={<SeriesPage />} />
          <Route path="invoices/upload" element={<InvoiceUploadPage />} />
          <Route path="invoices/review/:invoiceId" element={<InvoiceReviewPage />} />
          <Route path="invoices/purchase" element={<PurchaseInvoicesPage />} />
          <Route path="invoices/sales" element={<SalesInvoicesPage />} />
          <Route path="invoices/sales/new" element={<CreateSalesInvoicePage />} />
          <Route path="invoices/sales/:invoiceId" element={<SalesInvoiceDetailPage />} />
          <Route path="ledgers" element={<LedgersPage />} />
          <Route path="payments" element={<PaymentsPage />} />
          <Route path="discounts" element={<DiscountsPage />} />
          <Route
            path="reports"
            element={
              <Suspense fallback={<CardSkeleton />}>
                <ReportsPage />
              </Suspense>
            }
          />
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
