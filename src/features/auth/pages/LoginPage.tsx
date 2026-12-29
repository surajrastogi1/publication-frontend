import { useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { Eye, EyeOff, LoaderCircle, LockKeyhole, Mail, BookOpen } from "lucide-react"
import { useForm } from "react-hook-form"
import { useLocation, useNavigate } from "react-router-dom"
import { toast } from "sonner"
import { Button } from "@/components/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/card"
import { Input } from "@/components/input"
import { useAuth } from "@/features/auth/context/useAuth"
import { loginSchema, type LoginFormValues } from "@/features/auth/schemas/auth.schema"
import type { LoginRequest } from "@/features/auth/types/auth.types"
import axios from "axios"

interface LoginLocationState {
  from?: {
    pathname: string
    search?: string
    hash?: string
  }
}

export function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [showPassword, setShowPassword] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  })

  const onSubmit = async (values: LoginRequest) => {
    setSubmitError(null)

    try {
      await login(values)
      const state = location.state as LoginLocationState | null
      const destination = state?.from
      const returnPath = destination
        ? `${destination.pathname}${destination.search ?? ""}${destination.hash ?? ""}`
        : "/dashboard"
      navigate(returnPath.startsWith("/") && !returnPath.startsWith("//") ? returnPath : "/dashboard", {
        replace: true,
      })
    } catch (error: unknown) {
      const status = axios.isAxiosError(error) ? error.response?.status : undefined
      const isLoginRequest = axios.isAxiosError(error)
        && error.config?.url?.endsWith("/api/v1/auth/login")
      const message = status === 401 && isLoginRequest
        ? "Invalid email or password."
        : status === 403
          ? "This account is inactive. Contact your administrator."
          : "Unable to sign in right now. Check your connection and try again."

      setSubmitError(message)
      toast.error(message)
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 py-10">
      <Card className="w-full max-w-md shadow-sm">
        <CardHeader className="items-center gap-3 pb-2 text-center">
          <div className="flex size-12 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <BookOpen aria-hidden="true" className="size-6" />
          </div>
          <div className="space-y-1">
            <CardTitle className="text-2xl">Publication Manager</CardTitle>
            <CardDescription>Sign in to manage your publication billing.</CardDescription>
          </div>
        </CardHeader>
        <CardContent className="pt-5">
          <form className="space-y-5" onSubmit={handleSubmit(onSubmit)} noValidate>
            <div className="space-y-2">
              <label className="text-sm font-medium" htmlFor="email">Email address</label>
              <div className="relative">
                <Mail aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  {...register("email")}
                  autoComplete="username"
                  className="h-10 pl-9"
                  id="email"
                  type="email"
                  placeholder="name@company.com"
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? "email-error" : undefined}
                />
              </div>
              {errors.email && (
                <p className="text-sm text-destructive" id="email-error" role="alert">
                  {errors.email.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium" htmlFor="password">Password</label>
              <div className="relative">
                <LockKeyhole aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  {...register("password")}
                  autoComplete="current-password"
                  className="h-10 px-9"
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={errors.password ? "password-error" : undefined}
                />
                <Button
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-1 top-1/2 -translate-y-1/2"
                  onClick={() => setShowPassword((visible) => !visible)}
                  size="icon"
                  type="button"
                  variant="ghost"
                >
                  {showPassword ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
                </Button>
              </div>
              {errors.password && (
                <p className="text-sm text-destructive" id="password-error" role="alert">
                  {errors.password.message}
                </p>
              )}
            </div>

            {submitError && (
              <p className="text-sm text-destructive" role="alert">{submitError}</p>
            )}

            <Button className="h-10 w-full" disabled={isSubmitting} type="submit">
              {isSubmitting && <LoaderCircle aria-hidden="true" className="animate-spin" />}
              {isSubmitting ? "Signing in..." : "Sign in"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </main>
  )
}
