# AGENTS.md --- Publication Billing System (Frontend)

## 1. Project context

This repository contains the frontend for a publication billing and
ledger application used in a real business.

The application helps the business operator: - Manage publications,
distributors/parties, and book series. - Upload original invoice PDFs
received from publications. - Extract invoice and book-line information
from PDFs. - Review and correct extracted information. - Apply a
distributor discount to create a separate sales invoice. - Generate and
download the distributor invoice PDF. - Track publication payables,
distributor receivables, payments, and ledgers. - View dashboard
summaries and reports.

The backend already exists and is built with FastAPI and PostgreSQL. The
frontend must use the existing backend APIs. Do not recreate backend
business logic in the frontend.

The first target is a Windows desktop application. The frontend is built
with React and TypeScript and will be packaged with Tauri. An Android
application may be developed separately later with React Native and
Expo.

## 2. Core engineering principles

1.  **Inspect before changing.** Read the existing project structure,
    package scripts, types, API services, routes, and relevant
    components before editing.
2.  **Preserve working code.** Do not rewrite or replace existing
    implementations without identifying a concrete problem.
3.  **Follow the existing conventions.** Reuse established naming,
    folder structure, styling, component patterns, and libraries.
4.  **Keep changes focused.** Implement one feature or well-defined task
    at a time. Avoid unrelated refactors.
5.  **Use TypeScript properly.** Prefer explicit types and safe
    narrowing. Avoid `any`; if unavoidable, explain why and keep its use
    narrow.
6.  **Backend is authoritative.** The backend validates business rules,
    calculates financial values, persists records, and determines ledger
    balances.
7.  **No fabricated data in production UI.** Mock data may be used only
    in clearly identified development previews or tests. Do not leave
    hardcoded demo values in connected screens.
8.  **Handle all states.** Every data-driven screen should consider
    loading, success, empty, error, and where relevant, permission or
    offline states.
9.  **Protect business data.** Do not expose secrets, tokens, private
    invoice files, or customer information in logs or source control.
10. **Explain changes.** At the end of a task, summarize files changed,
    behavior added, tests run, and any remaining limitations.

## 3. Expected technology

Use the technologies already present in the repository. Do not install
or migrate libraries without a reason.

Preferred stack, if the project has not already chosen alternatives: -
React - TypeScript - Vite - Tailwind CSS - shadcn/ui - React Router -
Axios - TanStack Query - React Hook Form - Zod - Lucide React - Tauri
for Windows desktop packaging

Do not add all shadcn/ui components at once. Add only the components
required by the current feature.

## 4. Architecture and code organization

Prefer feature-oriented organization. Adapt this to the repository
rather than forcing a large restructure.

``` text
src/
  app/
    providers/
    router.tsx
  components/
    ui/
    layout/
    common/
    tables/
  features/
    auth/
    dashboard/
    publications/
    distributors/
    series/
    invoices/
    ledger/
    payments/
    reports/
  hooks/
  lib/
  services/
  types/
  utils/
  App.tsx
  main.tsx
```

Guidelines: - Keep feature-specific components, hooks, schemas, and
types near their feature when practical. - Keep shared UI primitives in
`components/ui`. - Keep the application shell (sidebar, header,
navigation, breadcrumbs) in `components/layout`. - Keep API client
configuration in `lib` and API functions in feature services or the
established service layer. - Keep reusable formatting and non-business
helpers in `utils`. - Avoid oversized components. Extract cohesive
pieces when they become difficult to understand or test. - Avoid
duplicate API request logic across components.

## 5. API integration

-   Use the existing FastAPI API contract and actual endpoint paths,
    request fields, response fields, and status codes.
-   Before integrating an endpoint, inspect the backend Swagger/OpenAPI
    documentation or existing API types. Do not guess field names or
    response shapes.
-   Use the configured API base URL from environment variables.
-   Do not hardcode production URLs.
-   Use a shared API client and consistent error handling.
-   Use TanStack Query for server state if it is already part of the
    project.
-   Invalidate or update relevant queries after mutations so the UI
    reflects saved backend data.
-   Do not silently swallow API errors.
-   Display useful, user-friendly error messages without exposing stack
    traces or sensitive backend details.
-   Handle multipart uploads with `FormData`. Do not manually set an
    incorrect multipart boundary.
-   Handle PDF downloads as binary/blob responses when required by the
    API.
-   Avoid duplicate submissions. Disable or guard submit actions while a
    request is in progress.
-   Add request cancellation or stale-request handling where it prevents
    outdated results from appearing.

## 6. Authentication and session security

-   Follow the authentication contract implemented by the backend.
-   Do not invent token formats, refresh flows, or cookie behavior.
    Inspect the backend implementation first.
-   Never place backend secrets or database credentials in frontend
    code.
-   Avoid storing long-lived credentials in `localStorage`.
-   For Tauri, use an appropriate OS-backed secure storage approach if
    tokens must be stored locally.
-   For browser-based use, prefer secure HttpOnly cookies when supported
    by the backend.
-   Keep protected routes protected and handle expired sessions
    consistently.
-   Clear user session state on logout.
-   Do not log passwords, access tokens, refresh tokens, or
    authorization headers.
-   Do not weaken authentication or disable route protection to make
    development easier.

## 7. Business rules and financial data

Financial correctness is critical.

-   Treat the backend as the source of truth for discounts, totals,
    taxes, invoice amounts, margins, payments, and outstanding balances.
-   The frontend may show previews, but must not be the authority for
    persisted financial calculations.
-   Do not use JavaScript floating-point arithmetic as the authoritative
    way to calculate money.
-   Preserve monetary precision and formatting returned by the backend.
    Use decimal-safe handling for any client-side preview.
-   Never overwrite or modify the original publication invoice PDF or
    its original extracted values when creating a distributor invoice.
-   Keep purchase invoices and sales invoices distinct and linked
    according to the backend data model.
-   Clearly distinguish publication discount from distributor discount.
-   Support invoice-wide discount and per-book overrides only if the
    backend supports them.
-   Do not assume every book has the same discount unless the selected
    business rule says so.
-   Do not assume tax treatment, rounding rules, or margin definitions.
    Follow the backend contract.
-   Do not optimistically change ledger balances unless the backend
    design explicitly supports it.
-   Financial corrections should use backend-supported adjustment or
    reversal workflows, not destructive UI deletion.
-   Confirm potentially destructive actions and explain their effect.

## 8. Invoice and PDF workflow

The intended user journey is:

1.  Select a publication.
2.  Upload the original publication invoice PDF.
3.  Show upload and extraction progress.
4.  Display extracted invoice-level and book-level data.
5.  Allow the operator to review and correct extracted fields.
6.  Confirm the purchase invoice through the backend.
7.  Select the distributor and relevant series, where required.
8.  Enter the distributor discount.
9.  Request or preview the backend calculation.
10. Review the calculated sales invoice.
11. Generate and save the separate sales invoice.
12. View, download, or print the generated PDF.
13. Verify that the relevant ledgers reflect the backend's saved
    transactions.

Additional requirements: - Make the original PDF available for review
without modifying it. - Clearly indicate extraction failures and fields
requiring review. - Preserve user corrections when navigating within the
workflow where practical. - Do not mark an invoice as confirmed until
the backend confirms success. - Handle large PDFs and slow processing
with progress or status polling if supported by the backend. - Never
show a successful generation state before the backend confirms the
invoice was generated. - Use the backend's returned document URL or
download endpoint. Do not construct file paths or URLs by guessing.

## 9. UI and UX guidelines

The primary user is a business operator, so prioritize clarity, speed,
and low-friction workflows over visual effects.

-   Use a professional, restrained accounting-software interface.
-   Prefer clear labels and familiar business terminology.
-   Use consistent spacing, typography, colors, buttons, tables, and
    form layouts.
-   Make important actions easy to find.
-   Use readable tables for invoices, books, payments, and ledger
    entries.
-   Format dates, currencies, and numbers consistently with the
    application's intended locale and backend data.
-   Make validation errors visible beside the relevant fields.
-   Use confirmation dialogs for destructive or financially significant
    actions.
-   Provide clear empty states with a useful next action.
-   Ensure keyboard navigation and visible focus states.
-   Do not rely on color alone to communicate status.
-   Avoid unnecessary animations, decorative charts, and excessive
    dashboard cards.
-   Optimize desktop layouts for invoice review and data entry.
-   Keep responsive behavior usable for smaller screens, while treating
    the Windows desktop workflow as the first priority.
-   Do not use fake buttons or controls that do nothing.

## 10. Forms, tables, and user input

-   Use the project's established form library and validation approach.
-   Validate inputs on the client for usability, while relying on
    backend validation for correctness.
-   Preserve entered form data when a recoverable request fails.
-   Show field-level errors when the API provides them.
-   Use pagination and server-side filtering when supported by the API.
-   Provide useful sorting and search behavior without downloading
    unbounded datasets.
-   Make table actions accessible and clearly named.
-   Confirm before deleting, archiving, reversing, or otherwise changing
    important records.
-   Do not silently truncate invoice or book data.

## 11. Desktop and file handling

-   Treat Tauri as the desktop shell, not as a reason to move business
    logic into the desktop client.
-   Keep API calls and business rules compatible with a future mobile
    client.
-   Use Tauri capabilities and permissions conservatively.
-   Do not enable broad filesystem or shell access without a specific
    requirement.
-   Use safe file dialogs and approved Tauri APIs for local file access.
-   Validate file type and size in the UI for user feedback, while
    retaining backend validation.
-   Test PDF preview, download, save, and print behavior in the packaged
    Windows application, not only in the browser.
-   Do not assume browser APIs behave identically inside Tauri.

## 12. Testing and quality checks

For each feature: 1. Test the normal success path. 2. Test invalid and
missing input. 3. Test loading and empty states. 4. Test backend errors
and network failures. 5. Test duplicate clicks or repeated submissions.
6. Verify that saved data is shown correctly after refreshing or
revisiting the page.

Use the testing tools already configured in the repository. Preferred
options when needed: - Vitest - React Testing Library - Playwright

Before declaring a task complete: - Run the available lint command. -
Run TypeScript checks or the build. - Run relevant tests. - Fix errors
introduced by the change. - Report checks that could not be run.

Do not claim tests passed unless they were actually run and passed.

## 13. Accessibility and maintainability

-   Use semantic HTML.
-   Associate labels with form controls.
-   Provide accessible names for icon-only buttons.
-   Ensure keyboard operation for dialogs, menus, and forms.
-   Maintain adequate text contrast.
-   Avoid unnecessary global state.
-   Keep component props and API types explicit.
-   Remove unused imports and dead code introduced by changes.
-   Do not add abstractions that make a simple feature harder to follow.

## 14. Working procedure for coding agents

For every assigned task:

1.  Restate the task briefly and identify the relevant feature.
2.  Inspect the existing implementation and API contract.
3.  Identify the smallest safe change.
4.  Implement the feature using existing conventions.
5.  Add or update tests.
6.  Run relevant checks.
7.  Summarize:
    -   What changed.
    -   Which files changed.
    -   How to test it.
    -   Test/build results.
    -   Known limitations or follow-up work.

If a required backend endpoint or field is missing: - Do not fabricate
it. - Identify the exact missing contract. - Continue only with work
that can be completed safely. - Ask for clarification when the missing
business rule changes the behavior.

## 15. Out of scope unless explicitly requested

Do not independently: - Rewrite the backend. - Change database schemas
or migrations. - Change invoice or accounting business rules. - Add
inventory management. - Add features unrelated to the publication
billing workflow. - Replace the existing UI stack. - Introduce a new
state-management library without a demonstrated need. - Add AI-based
extraction or external services when the backend already provides
extraction. - Deploy the application or use real customer data without
explicit authorization.

## 16. Definition of done

A feature is complete only when: - It follows the existing architecture
and conventions. - It uses the actual backend contract. - It handles
loading, success, empty, and error states. - It validates user input. -
It protects sensitive business data. - It has appropriate tests or
documented manual verification. - It passes the relevant lint,
type-check, and build commands. - Its user-facing actions work as
described. - The implementation and any remaining limitations are
documented.
