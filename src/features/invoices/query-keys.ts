export const invoiceQueryKeys = {
  all: ["invoices"] as const,
  detail: (invoiceId: string) => ["invoices", "detail", invoiceId] as const,
  recentUploads: ["documents", "recent-uploads", "purchase_pdf"] as const,
}

export const invoiceReviewQueryKeys = {
  pdf: (documentId: string) => ["documents", "pdf", documentId] as const,
}
