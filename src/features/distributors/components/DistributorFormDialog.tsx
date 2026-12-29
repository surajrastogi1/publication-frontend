import { useState } from "react"
import axios from "axios"
import { zodResolver } from "@hookform/resolvers/zod"
import { LoaderCircle } from "lucide-react"
import { useForm } from "react-hook-form"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/input"
import {
  distributorSchema,
  toDistributorPayload,
  type DistributorFormValues,
} from "@/features/distributors/schemas/distributor.schema"
import type {
  Distributor,
  DistributorCreate,
} from "@/features/distributors/types/distributor.types"

interface DistributorFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  distributor?: Distributor | null
  onSubmit: (payload: DistributorCreate) => Promise<void>
}

const emptyValues: DistributorFormValues = {
  name: "",
  business_name: "",
  phone: "",
  email: "",
  gstin: "",
  city: "",
  state: "",
  address: "",
}

const distributorFields = [
  "name",
  "business_name",
  "phone",
  "email",
  "gstin",
  "city",
  "state",
  "address",
] as const

function isDistributorField(value: unknown): value is keyof DistributorFormValues {
  return typeof value === "string" && distributorFields.some((field) => field === value)
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null
}

export function DistributorFormDialog({
  open,
  onOpenChange,
  distributor,
  onSubmit,
}: DistributorFormDialogProps) {
  const [formError, setFormError] = useState<string | null>(null)
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<DistributorFormValues>({
    resolver: zodResolver(distributorSchema),
    defaultValues: distributor
      ? {
          name: distributor.name,
          business_name: distributor.business_name ?? "",
          phone: distributor.phone ?? "",
          email: distributor.email ?? "",
          gstin: distributor.gstin ?? "",
          city: distributor.city ?? "",
          state: distributor.state ?? "",
          address: distributor.address ?? "",
        }
      : emptyValues,
  })

  const onFormSubmit = async (values: DistributorFormValues) => {
    setFormError(null)

    try {
      await onSubmit(toDistributorPayload(values))
      onOpenChange(false)
    } catch (error: unknown) {
      const detail = axios.isAxiosError(error) && isRecord(error.response?.data)
        ? error.response.data.detail
        : undefined
      let hasFieldError = false

      if (Array.isArray(detail)) {
        for (const issue of detail) {
          if (!isRecord(issue) || !Array.isArray(issue.loc) || typeof issue.msg !== "string") {
            continue
          }

          const field = issue.loc.at(-1)
          if (isDistributorField(field)) {
            setError(field, { type: "server", message: issue.msg })
            hasFieldError = true
          }
        }
      }

      if (hasFieldError) return

      setFormError("Unable to save this distributor. Please review the details and try again.")
    }
  }

  const isEditing = Boolean(distributor)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Edit distributor" : "Add distributor"}</DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Update the distributor contact and business details."
              : "Enter the distributor details used for sales invoices and payments."}
          </DialogDescription>
        </DialogHeader>

        <form className="space-y-5" noValidate onSubmit={handleSubmit(onFormSubmit)}>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2 sm:col-span-2">
              <label className="text-sm font-medium" htmlFor="distributor-name">
                Distributor name <span className="text-destructive">*</span>
              </label>
              <Input
                {...register("name")}
                autoFocus
                id="distributor-name"
                maxLength={200}
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? "distributor-name-error" : undefined}
              />
              {errors.name && (
                <p className="text-sm text-destructive" id="distributor-name-error" role="alert">
                  {errors.name.message}
                </p>
              )}
            </div>

            <div className="space-y-2 sm:col-span-2">
              <label className="text-sm font-medium" htmlFor="distributor-business-name">Business name</label>
              <Input
                {...register("business_name")}
                id="distributor-business-name"
                maxLength={200}
                aria-invalid={Boolean(errors.business_name)}
                aria-describedby={errors.business_name ? "distributor-business-name-error" : undefined}
              />
              {errors.business_name && (
                <p className="text-sm text-destructive" id="distributor-business-name-error" role="alert">
                  {errors.business_name.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium" htmlFor="distributor-phone">Phone</label>
              <Input
                {...register("phone")}
                autoComplete="tel"
                id="distributor-phone"
                maxLength={20}
                type="tel"
                aria-invalid={Boolean(errors.phone)}
                aria-describedby={errors.phone ? "distributor-phone-error" : undefined}
              />
              {errors.phone && (
                <p className="text-sm text-destructive" id="distributor-phone-error" role="alert">
                  {errors.phone.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium" htmlFor="distributor-email">Email</label>
              <Input
                {...register("email")}
                autoComplete="email"
                id="distributor-email"
                type="email"
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? "distributor-email-error" : undefined}
              />
              {errors.email && (
                <p className="text-sm text-destructive" id="distributor-email-error" role="alert">
                  {errors.email.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium" htmlFor="distributor-gstin">GSTIN</label>
              <Input
                {...register("gstin")}
                id="distributor-gstin"
                maxLength={20}
                aria-invalid={Boolean(errors.gstin)}
                aria-describedby={errors.gstin ? "distributor-gstin-error" : undefined}
              />
              {errors.gstin && (
                <p className="text-sm text-destructive" id="distributor-gstin-error" role="alert">
                  {errors.gstin.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium" htmlFor="distributor-city">City</label>
              <Input
                {...register("city")}
                id="distributor-city"
                maxLength={100}
                aria-invalid={Boolean(errors.city)}
                aria-describedby={errors.city ? "distributor-city-error" : undefined}
              />
              {errors.city && (
                <p className="text-sm text-destructive" id="distributor-city-error" role="alert">
                  {errors.city.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium" htmlFor="distributor-state">State</label>
              <Input
                {...register("state")}
                id="distributor-state"
                maxLength={100}
                aria-invalid={Boolean(errors.state)}
                aria-describedby={errors.state ? "distributor-state-error" : undefined}
              />
              {errors.state && (
                <p className="text-sm text-destructive" id="distributor-state-error" role="alert">
                  {errors.state.message}
                </p>
              )}
            </div>

            <div className="space-y-2 sm:col-span-2">
              <label className="text-sm font-medium" htmlFor="distributor-address">Address</label>
              <Input
                {...register("address")}
                id="distributor-address"
                aria-invalid={Boolean(errors.address)}
                aria-describedby={errors.address ? "distributor-address-error" : undefined}
              />
              {errors.address && (
                <p className="text-sm text-destructive" id="distributor-address-error" role="alert">
                  {errors.address.message}
                </p>
              )}
            </div>
          </div>

          {formError && <p className="text-sm text-destructive" role="alert">{formError}</p>}

          <DialogFooter>
            <Button
              disabled={isSubmitting}
              onClick={() => onOpenChange(false)}
              type="button"
              variant="outline"
            >
              Cancel
            </Button>
            <Button disabled={isSubmitting} type="submit">
              {isSubmitting && <LoaderCircle aria-hidden="true" className="animate-spin" />}
              {isSubmitting ? "Saving..." : isEditing ? "Save changes" : "Add distributor"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
