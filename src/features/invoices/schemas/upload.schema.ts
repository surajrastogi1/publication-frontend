import { z } from "zod"

export const MAX_INVOICE_PDF_SIZE_BYTES = 10 * 1024 * 1024

const pdfFileSchema = z.instanceof(File)
  .refine((file) => file.size > 0, "The selected PDF is empty.")
  .refine(
    (file) => file.size <= MAX_INVOICE_PDF_SIZE_BYTES,
    "PDF files must be 10 MB or smaller."
  )
  .refine(
    (file) => file.name.toLocaleLowerCase().endsWith(".pdf"),
    "Choose a file with a .pdf extension."
  )
  .refine(
    (file) => ["application/pdf", "application/octet-stream", ""].includes(file.type),
    "Choose a valid PDF file."
  )

export const invoiceUploadSchema = z.object({
  file: pdfFileSchema.optional(),
  publication_id: z.string(),
}).refine((values) => Boolean(values.file), {
  path: ["file"],
  message: "Choose a PDF invoice to continue.",
})

export type InvoiceUploadFormValues = z.infer<typeof invoiceUploadSchema>
