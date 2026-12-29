export const invoiceQueryKeys = {
  all: ["invoices"] as const,
  detail: (invoiceId: string) => ["invoices", "detail", invoiceId] as const,
  purchaseLists: (filters: unknown) => ["invoices", "purchase", filters] as const,
  salesLists: (filters: unknown) => ["invoices", "sales", filters] as const,
  salesDetail: (invoiceId: string) => ["invoices", "sales-detail", invoiceId] as const,
  recentUploads: ["documents", "recent-uploads", "purchase_pdf"] as const,
}

export const invoiceReviewQueryKeys = {
  pdf: (documentId: string) => ["documents", "pdf", documentId] as const,
}
