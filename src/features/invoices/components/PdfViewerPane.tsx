import { useEffect, useState } from "react"
import { Download, ExternalLink, FileText, RefreshCw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader } from "@/components/card"
import { EmptyState } from "@/components/common/EmptyState"
import { Skeleton } from "@/components/skeleton"
import { useInvoicePdf } from "@/features/invoices/hooks/useInvoiceReview"

interface PdfViewerPaneProps {
  documentId: string | null
}

export function PdfViewerPane({ documentId }: PdfViewerPaneProps) {
  const pdfQuery = useInvoicePdf(documentId)
  const [pdfUrl, setPdfUrl] = useState<string | null>(null)
  const [failedUrl, setFailedUrl] = useState<string | null>(null)
  const blob = pdfQuery.data?.blob

  useEffect(() => {
    if (!blob) return

    const url = URL.createObjectURL(blob)
    // The URL is a browser resource needed by the iframe and toolbar links.
    // eslint-disable-next-line react/set-state-in-effect
    setPdfUrl(url)
    return () => URL.revokeObjectURL(url)
  }, [blob])

  return (
    <Card className="overflow-hidden border border-slate-200 shadow-none lg:sticky lg:top-20">
      <CardHeader className="flex-row items-center justify-between gap-3 border-b border-slate-100 py-3">
        <div className="flex min-w-0 items-center gap-2">
          <FileText aria-hidden="true" className="size-4 shrink-0 text-red-600" />
          <span className="truncate text-sm font-medium">
            {pdfQuery.data?.document.file_name ?? "Original invoice PDF"}
          </span>
        </div>
        {pdfQuery.data && pdfUrl && (
          <div className="flex shrink-0 gap-1">
            <Button
              aria-label="Open PDF in a new tab"
              render={
                <a
                  href={pdfUrl}
                  rel="noreferrer"
                  target="_blank"
                />
              }
              size="icon-sm"
              variant="ghost"
            >
              <ExternalLink aria-hidden="true" />
            </Button>
            <Button
              aria-label="Download original PDF"
              render={
                <a
                  download={pdfQuery.data.document.file_name}
                  href={pdfUrl}
                />
              }
              size="icon-sm"
              variant="ghost"
            >
              <Download aria-hidden="true" />
            </Button>
          </div>
        )}
      </CardHeader>
      <CardContent className="h-[60vh] min-h-96 p-0 lg:h-[calc(100svh-14rem)]">
        {!documentId ? (
          <EmptyState
            description="This invoice does not have an attached source PDF."
            icon={FileText}
            title="No source PDF"
          />
        ) : pdfQuery.isLoading ? (
          <Skeleton className="h-full min-h-96 w-full rounded-none" />
        ) : !pdfQuery.data ? (
          <EmptyState
            action={
              <Button onClick={() => void pdfQuery.refetch()} variant="outline">
                <RefreshCw aria-hidden="true" />
                Retry
              </Button>
            }
            description="The original PDF could not be downloaded. Check your connection and try again."
            icon={FileText}
            title="Unable to load PDF"
          />
        ) : !pdfUrl ? (
          <Skeleton className="h-full min-h-96 w-full rounded-none" />
        ) : failedUrl === pdfUrl ? (
          <EmptyState
            description="The PDF could not be displayed in this browser. Try opening or downloading the original file."
            icon={FileText}
            title="PDF preview unavailable"
          />
        ) : (
          <iframe
            className="h-full min-h-96 w-full bg-slate-100"
            onError={() => setFailedUrl(pdfUrl)}
            src={pdfUrl}
            title={`Original invoice PDF: ${pdfQuery.data.document.file_name}`}
          />
        )}
      </CardContent>
    </Card>
  )
}
