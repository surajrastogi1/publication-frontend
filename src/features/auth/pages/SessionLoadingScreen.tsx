import { LoaderCircle } from "lucide-react"

export function SessionLoadingScreen() {
  return (
    <main
      aria-busy="true"
      aria-label="Checking session"
      className="flex min-h-screen items-center justify-center bg-background"
      role="status"
    >
      <div className="flex items-center gap-3 text-sm text-muted-foreground">
        <LoaderCircle aria-hidden="true" className="size-5 animate-spin text-primary" />
        Checking your session...
      </div>
    </main>
  )
}
