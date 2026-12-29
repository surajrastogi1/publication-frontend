import { ChevronDown, LogOut, UserRound } from "lucide-react"
import { Badge } from "@/components/badge"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/dropdown-menu"
import { Separator } from "@/components/ui/separator"
import { AppBreadcrumbs } from "@/components/layout/AppBreadcrumbs"
import { useSignOut } from "@/components/layout/useSignOut"
import { SidebarTrigger } from "@/components/sidebar"
import { useAuth } from "@/features/auth/context/useAuth"

export function AppHeader() {
  const { user } = useAuth()
  const signOut = useSignOut()

  return (
    <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between gap-4 border-b border-slate-200 bg-white/95 px-4 backdrop-blur supports-backdrop-filter:bg-white/80 sm:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <SidebarTrigger aria-label="Toggle navigation" />
        <Separator aria-orientation="vertical" className="h-5" orientation="vertical" />
        <AppBreadcrumbs />
      </div>

      {user && (
        <DropdownMenu>
          <DropdownMenuTrigger
            aria-label="Open account menu"
            className="flex h-9 shrink-0 items-center gap-2 rounded-md px-2 text-sm outline-none transition-colors hover:bg-slate-100 focus-visible:ring-2 focus-visible:ring-ring"
          >
            <div
              aria-hidden="true"
              className="flex size-7 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary"
            >
              {user.full_name.trim().charAt(0).toUpperCase()}
            </div>
            <span className="hidden max-w-40 truncate font-medium text-foreground sm:inline">
              {user.full_name}
            </span>
            <ChevronDown aria-hidden="true" className="size-4 text-muted-foreground" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-64">
            <DropdownMenuLabel className="font-normal">
              <div className="flex items-start gap-2">
                <UserRound aria-hidden="true" className="mt-0.5 size-4 text-muted-foreground" />
                <div className="min-w-0 space-y-1">
                  <p className="truncate text-sm font-medium text-foreground">{user.full_name}</p>
                  <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                  {user.role && (
                    <Badge className="capitalize" variant="secondary">{user.role}</Badge>
                  )}
                </div>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => void signOut()}>
              <LogOut aria-hidden="true" />
              Log out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )}
    </header>
  )
}
