import { BookOpen, CreditCard, FileUp, Users } from "lucide-react"
import { Link } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/card"

const actions = [
  { label: "Upload invoice", href: "/invoices/upload", icon: FileUp },
  { label: "Publications", href: "/publications", icon: BookOpen },
  { label: "Distributors", href: "/distributors", icon: Users },
  { label: "Payments", href: "/payments", icon: CreditCard },
]

export function QuickActions() {
  return (
    <Card className="border border-slate-200 shadow-none">
      <CardHeader className="pb-3">
        <CardTitle className="text-base">Quick actions</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-wrap gap-2">
        {actions.map(({ label, href, icon: Icon }) => (
          <Button
            className="justify-start"
            key={href}
            render={<Link to={href} />}
            variant="outline"
          >
            <Icon aria-hidden="true" />
            {label}
          </Button>
        ))}
      </CardContent>
    </Card>
  )
}
