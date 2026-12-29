import { LoaderCircle, Upload } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/card"

interface UploadProgressCardProps {
  progress: number
  isUploading: boolean
  isExtracting: boolean
}

export function UploadProgressCard({
  progress,
  isUploading,
  isExtracting,
}: UploadProgressCardProps) {
  const active = isUploading || isExtracting

  return (
    <Card className="border border-slate-200 shadow-none">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          {isExtracting
            ? <LoaderCircle aria-hidden="true" className="size-4 animate-spin text-primary" />
            : <Upload aria-hidden="true" className="size-4 text-primary" />}
          {isExtracting ? "Extracting invoice data..." : "Upload progress"}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div
          aria-label={isExtracting ? "Extraction in progress" : `Upload progress: ${progress}%`}
          aria-valuemax={100}
          aria-valuemin={0}
          aria-valuenow={isExtracting ? 100 : progress}
          className="h-2 overflow-hidden rounded-full bg-slate-100"
          role="progressbar"
        >
          <div
            className="h-full rounded-full bg-primary transition-[width] duration-300"
            style={{ width: `${isExtracting ? 100 : progress}%` }}
          />
        </div>
        <div className="flex justify-between text-sm text-muted-foreground">
          <span>{isExtracting ? "Waiting for the backend extraction result" : active ? "Uploading PDF" : "Upload complete"}</span>
          <span>{isExtracting ? "Processing" : `${progress}%`}</span>
        </div>
      </CardContent>
    </Card>
  )
}
