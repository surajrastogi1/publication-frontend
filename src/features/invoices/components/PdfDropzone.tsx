import { useEffect, useRef, useState, type DragEvent } from "react"
import { Eye, FileText, FileUp, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "cn"

interface PdfDropzoneProps {
  file?: File
  error?: string
  disabled?: boolean
  onFileChange: (file?: File) => void
}

function formatFileSize(bytes: number) {
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(0)} KB`
  }
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

export function PdfDropzone({
  file,
  error,
  disabled = false,
  onFileChange,
}: PdfDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const previewUrlRef = useRef<string | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [isPreviewOpen, setIsPreviewOpen] = useState(false)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)

  useEffect(() => {
    return () => {
      if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current)
    }
  }, [])

  const clearPreview = () => {
    if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current)
    previewUrlRef.current = null
    setPreviewUrl(null)
    setIsPreviewOpen(false)
  }

  const handleBrowse = (selectedFile?: File) => {
    clearPreview()
    onFileChange(selectedFile)
    if (inputRef.current) inputRef.current.value = ""
  }

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    setIsDragging(false)
    if (!disabled) handleBrowse(event.dataTransfer.files.item(0) ?? undefined)
  }

  const togglePreview = () => {
    if (isPreviewOpen) {
      clearPreview()
    } else if (file) {
      const url = URL.createObjectURL(file)
      previewUrlRef.current = url
      setPreviewUrl(url)
      setIsPreviewOpen(true)
    }
  }

  return (
    <div className="space-y-3">
      <div
        className={cn(
          "rounded-xl border border-dashed p-6 text-center transition-colors",
          isDragging ? "border-primary bg-primary/5" : "border-slate-300 bg-slate-50/70",
          disabled && "cursor-not-allowed opacity-60"
        )}
        onDragEnter={(event) => {
          event.preventDefault()
          if (!disabled) setIsDragging(true)
        }}
        onDragLeave={(event) => {
          event.preventDefault()
          setIsDragging(false)
        }}
        onDragOver={(event) => event.preventDefault()}
        onDrop={handleDrop}
      >
        <input
          accept=".pdf,application/pdf"
          className="sr-only"
          disabled={disabled}
          id="invoice-pdf"
          onChange={(event) => handleBrowse(event.currentTarget.files?.[0])}
          ref={inputRef}
          type="file"
          aria-describedby={error ? "invoice-pdf-error" : "invoice-pdf-help"}
        />

        {file ? (
          <div className="flex flex-col items-center gap-3">
            <div className="flex size-11 items-center justify-center rounded-lg bg-red-50 text-red-600">
              <FileText aria-hidden="true" className="size-6" />
            </div>
            <div className="min-w-0">
              <p className="max-w-full truncate font-medium text-slate-900">{file.name}</p>
              <p className="text-sm text-muted-foreground">{formatFileSize(file.size)}</p>
            </div>
            <div className="flex flex-wrap justify-center gap-2">
              <Button
                disabled={disabled}
                onClick={() => inputRef.current?.click()}
                size="sm"
                type="button"
                variant="outline"
              >
                Change file
              </Button>
              <Button
                disabled={disabled}
                onClick={() => handleBrowse(undefined)}
                size="sm"
                type="button"
                variant="ghost"
              >
                <X aria-hidden="true" />
                Remove
              </Button>
              {previewUrl && (
                <Button
                  onClick={togglePreview}
                  size="sm"
                  type="button"
                  variant="ghost"
                >
                  <Eye aria-hidden="true" />
                  {isPreviewOpen ? "Hide preview" : "Preview PDF"}
                </Button>
              )}
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3">
            <div className="flex size-11 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <FileUp aria-hidden="true" className="size-6" />
            </div>
            <div className="space-y-1">
              <p className="font-medium text-slate-900">Drop an invoice PDF here</p>
              <p className="text-sm text-muted-foreground">PDF only, maximum 10 MB</p>
            </div>
            <Button
              disabled={disabled}
              onClick={() => inputRef.current?.click()}
              type="button"
              variant="outline"
            >
              Browse files
            </Button>
          </div>
        )}
      </div>

      {error && (
        <p className="text-sm text-destructive" id="invoice-pdf-error" role="alert">
          {error}
        </p>
      )}
      {!error && (
        <p className="text-xs text-muted-foreground" id="invoice-pdf-help">
          The original PDF is stored unchanged and used to create a separate purchase invoice.
        </p>
      )}

      {isPreviewOpen && previewUrl && (
        <iframe
          className="h-[28rem] w-full rounded-lg border border-slate-200 bg-white"
          src={previewUrl}
          title={`Preview of ${file?.name ?? "selected invoice PDF"}`}
        />
      )}
    </div>
  )
}
