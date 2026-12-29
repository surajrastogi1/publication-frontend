import { useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { Controller, useForm, useWatch } from "react-hook-form"
import { useNavigate } from "react-router-dom"
import { FileCheck2, Info, LoaderCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/card"
import { PageHeader } from "@/components/common/PageHeader"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/select"
import { PdfDropzone } from "@/features/invoices/components/PdfDropzone"
import { RecentUploadsList } from "@/features/invoices/components/RecentUploadsList"
import { UploadProgressCard } from "@/features/invoices/components/UploadProgressCard"
import { useInvoiceUpload } from "@/features/invoices/hooks/useInvoiceUpload"
import {
  invoiceUploadSchema,
  type InvoiceUploadFormValues,
} from "@/features/invoices/schemas/upload.schema"
import type { InvoiceDocument } from "@/features/invoices/types/invoice.types"
import { usePublications } from "@/features/publications/hooks/usePublications"

const AUTO_DETECT_PUBLICATION = "__auto_detect_publication__"

export function InvoiceUploadPage() {
  const navigate = useNavigate()
  const publicationsQuery = usePublications()
  const { uploadProgress, uploadMutation, extractMutation } = useInvoiceUpload()
  const [uploadedDocument, setUploadedDocument] = useState<InvoiceDocument | null>(null)
  const [completedInvoiceId, setCompletedInvoiceId] = useState<string | null>(null)
  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors, isValid },
  } = useForm<InvoiceUploadFormValues>({
    resolver: zodResolver(invoiceUploadSchema),
    mode: "onChange",
    defaultValues: {
      file: undefined,
      publication_id: "",
    },
  })
  const selectedFile = useWatch({ control, name: "file" })
  const selectedPublicationId = useWatch({ control, name: "publication_id" })

  const isUploading = uploadMutation.isPending
  const isExtracting = extractMutation.isPending
  const isBusy = isUploading || isExtracting
  const publications = (publicationsQuery.data?.pages ?? [])
    .flatMap((page) => page)
    .filter((publication) => publication.is_active)

  const goToReview = (invoiceId: string) => {
    setCompletedInvoiceId(invoiceId)
    navigate(`/invoices/review/${invoiceId}`)
  }

  const startExtraction = (documentId: string, publicationId?: string) => {
    extractMutation.mutate(
      {
        document_id: documentId,
        ...(publicationId ? { publication_id: publicationId } : {}),
      },
      { onSuccess: (invoice) => goToReview(invoice.id) }
    )
  }

  const submitUpload = (values: InvoiceUploadFormValues) => {
    if (!values.file || completedInvoiceId) return

    if (uploadedDocument) {
      startExtraction(uploadedDocument.id, values.publication_id)
      return
    }

    const formData = new FormData()
    formData.append("file", values.file)
    formData.append("document_type", "purchase_pdf")

    uploadMutation.mutate(formData, {
      onSuccess: (document) => {
        setUploadedDocument(document)
        startExtraction(document.id, values.publication_id)
      },
    })
  }

  const handleFileChange = (file?: File) => {
    setValue("file", file, { shouldDirty: true, shouldValidate: true })
    setUploadedDocument(null)
    setCompletedInvoiceId(null)
  }

  return (
    <section className="space-y-6">
      <PageHeader
        description="Upload the original publication invoice PDF to create a purchase invoice and extract its details."
        title="Upload Invoice PDF"
      />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.4fr)_minmax(20rem,0.8fr)]">
        <Card className="border border-slate-200 shadow-none">
          <CardHeader>
            <CardTitle>Select an invoice PDF</CardTitle>
            <CardDescription>
              The file is uploaded first, then the backend extracts invoice and book-line information.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form className="space-y-6" noValidate onSubmit={handleSubmit(submitUpload)}>
              <PdfDropzone
                disabled={isBusy}
                error={errors.file?.message}
                file={selectedFile}
                onFileChange={handleFileChange}
              />

              <div className="space-y-2">
                <label className="text-sm font-medium" htmlFor="invoice-publication">
                  Publication <span className="text-muted-foreground">(optional)</span>
                </label>
                <Controller
                  control={control}
                  name="publication_id"
                  render={({ field }) => (
                    <Select
                      disabled={isBusy || publicationsQuery.isLoading}
                      onValueChange={(value) => field.onChange(
                        value === AUTO_DETECT_PUBLICATION ? "" : value ?? ""
                      )}
                      value={field.value || AUTO_DETECT_PUBLICATION}
                    >
                      <SelectTrigger className="w-full" id="invoice-publication">
                        <SelectValue placeholder="Auto-detect from invoice PDF" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value={AUTO_DETECT_PUBLICATION}>
                          Auto-detect from invoice PDF
                        </SelectItem>
                        {publications.map((publication) => (
                          <SelectItem key={publication.id} value={publication.id}>
                            {publication.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
                <p className="text-xs text-muted-foreground">
                  If left blank, the backend tries to identify a matching publication from the PDF.
                </p>
                {publicationsQuery.isError && (
                  <div className="flex items-center justify-between gap-2 text-sm text-destructive">
                    <span>Publications could not be loaded. Auto-detection is still available.</span>
                    <Button
                      onClick={() => void publicationsQuery.refetch()}
                      size="sm"
                      type="button"
                      variant="outline"
                    >
                      Retry
                    </Button>
                  </div>
                )}
                {publicationsQuery.hasNextPage && (
                  <Button
                    disabled={publicationsQuery.isFetchingNextPage}
                    onClick={() => void publicationsQuery.fetchNextPage()}
                    size="sm"
                    type="button"
                    variant="outline"
                  >
                    {publicationsQuery.isFetchingNextPage ? "Loading..." : "Load more publications"}
                  </Button>
                )}
              </div>

              {uploadedDocument && !completedInvoiceId && (
                <p className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900" role="status">
                  This PDF is already stored. Retry extraction below to avoid uploading it again.
                </p>
              )}

              {completedInvoiceId ? (
                <Button
                  className="w-full sm:w-auto"
                  onClick={() => navigate(`/invoices/review/${completedInvoiceId}`)}
                  type="button"
                >
                  <FileCheck2 aria-hidden="true" />
                  Review extracted data
                </Button>
              ) : (
                <Button
                  className="w-full sm:w-auto"
                  disabled={!selectedFile || !isValid || isBusy}
                  type="submit"
                >
                  {isBusy && <LoaderCircle aria-hidden="true" className="animate-spin" />}
                  {isUploading
                    ? "Uploading PDF..."
                    : isExtracting
                      ? "Extracting..."
                      : uploadedDocument
                        ? "Retry extraction"
                        : "Upload & Extract"}
                </Button>
              )}
            </form>
          </CardContent>
        </Card>

        <div className="space-y-6">
          {isBusy ? (
            <UploadProgressCard
              isExtracting={isExtracting}
              isUploading={isUploading}
              progress={uploadProgress}
            />
          ) : uploadedDocument && !completedInvoiceId ? (
            <Card className="border border-amber-200 bg-amber-50/50 shadow-none">
              <CardHeader>
                <CardTitle>PDF uploaded; extraction needs attention</CardTitle>
                <CardDescription>
                  Choose a publication if needed, then retry extraction. The PDF will not be uploaded again.
                </CardDescription>
              </CardHeader>
            </Card>
          ) : (
            <Card className="border border-slate-200 shadow-none">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Info aria-hidden="true" className="size-4 text-primary" />
                  Before you upload
                </CardTitle>
                <CardDescription>For the most reliable extraction:</CardDescription>
              </CardHeader>
              <CardContent className="space-y-2 text-sm text-muted-foreground">
                <p>Use a clear, complete PDF of the original purchase invoice.</p>
                <p>Check that invoice number, date, book names, quantities, and prices are readable.</p>
                <p>Maximum file size is 10 MB. The backend validates the PDF contents.</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      <RecentUploadsList
        isExtracting={isExtracting}
        onExtract={(documentId) => startExtraction(documentId, selectedPublicationId)}
        onReview={(invoiceId) => navigate(`/invoices/review/${invoiceId}`)}
      />
    </section>
  )
}
