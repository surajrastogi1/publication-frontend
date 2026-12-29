import { ShieldAlert } from "lucide-react"
import { useNavigate } from "react-router-dom"
import { Button } from "@/components/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/card"

export function UnauthorizedPage() {
  const navigate = useNavigate()

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 py-10">
      <Card className="w-full max-w-lg text-center">
        <CardHeader className="items-center">
          <div className="mb-2 flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
            <ShieldAlert aria-hidden="true" className="size-6" />
          </div>
          <CardTitle>Access denied</CardTitle>
          <CardDescription>
            You do not have permission to view this page. Contact your administrator if you believe this is a mistake.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex justify-center gap-3">
          <Button onClick={() => navigate(-1)} variant="outline">Go back</Button>
          <Button onClick={() => navigate("/dashboard", { replace: true })}>Return to dashboard</Button>
        </CardContent>
      </Card>
    </main>
  )
}
