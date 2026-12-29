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
  publicationSchema,
  toPublicationPayload,
  type PublicationFormValues,
} from "@/features/publications/schemas/publication.schema"
import type {
  Publication,
  PublicationCreate,
} from "@/features/publications/types/publication.types"

interface PublicationFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  publication?: Publication | null
  onSubmit: (payload: PublicationCreate) => Promise<void>
}

const emptyValues: PublicationFormValues = {
  name: "",
  contact_person: "",
  phone: "",
  email: "",
  gstin: "",
  address: "",
}

const publicationFields = [
  "name",
  "contact_person",
  "phone",
  "email",
  "gstin",
  "address",
] as const

function isPublicationField(value: unknown): value is keyof PublicationFormValues {
  return typeof value === "string" && publicationFields.some((field) => field === value)
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null
}

export function PublicationFormDialog({
  open,
  onOpenChange,
  publication,
  onSubmit,
}: PublicationFormDialogProps) {
  const [formError, setFormError] = useState<string | null>(null)
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<PublicationFormValues>({
    resolver: zodResolver(publicationSchema),
    defaultValues: publication
      ? {
          name: publication.name,
          contact_person: publication.contact_person ?? "",
          phone: publication.phone ?? "",
          email: publication.email ?? "",
          gstin: publication.gstin ?? "",
          address: publication.address ?? "",
        }
      : emptyValues,
  })

  const onFormSubmit = async (values: PublicationFormValues) => {
    setFormError(null)

    try {
      await onSubmit(toPublicationPayload(values))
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
          if (isPublicationField(field)) {
            setError(field, { type: "server", message: issue.msg })
            hasFieldError = true
          }
        }
      }

      if (hasFieldError) return

      const status = axios.isAxiosError(error) ? error.response?.status : undefined
      setFormError(status === 409
        ? "A publication with this name already exists."
        : "Unable to save this publication. Please review the details and try again.")
    }
  }

  const isEditing = Boolean(publication)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Edit publication" : "Add publication"}</DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Update the publication contact and billing details."
              : "Enter the publication details used for invoice processing."}
          </DialogDescription>
        </DialogHeader>

        <form className="space-y-5" noValidate onSubmit={handleSubmit(onFormSubmit)}>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2 sm:col-span-2">
              <label className="text-sm font-medium" htmlFor="publication-name">
                Publication name <span className="text-destructive">*</span>
              </label>
              <Input
                {...register("name")}
                autoFocus
                id="publication-name"
                maxLength={200}
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? "publication-name-error" : undefined}
              />
              {errors.name && (
                <p className="text-sm text-destructive" id="publication-name-error" role="alert">
                  {errors.name.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium" htmlFor="publication-contact-person">Contact person</label>
              <Input
                {...register("contact_person")}
                id="publication-contact-person"
                maxLength={120}
                aria-invalid={Boolean(errors.contact_person)}
                aria-describedby={errors.contact_person ? "publication-contact-person-error" : undefined}
              />
              {errors.contact_person && (
                <p className="text-sm text-destructive" id="publication-contact-person-error" role="alert">
                  {errors.contact_person.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium" htmlFor="publication-phone">Phone</label>
              <Input
                {...register("phone")}
                autoComplete="tel"
                id="publication-phone"
                maxLength={20}
                type="tel"
                aria-invalid={Boolean(errors.phone)}
                aria-describedby={errors.phone ? "publication-phone-error" : undefined}
              />
              {errors.phone && (
                <p className="text-sm text-destructive" id="publication-phone-error" role="alert">
                  {errors.phone.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium" htmlFor="publication-email">Email</label>
              <Input
                {...register("email")}
                autoComplete="email"
                id="publication-email"
                type="email"
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? "publication-email-error" : undefined}
              />
              {errors.email && (
                <p className="text-sm text-destructive" id="publication-email-error" role="alert">
                  {errors.email.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium" htmlFor="publication-gstin">GSTIN</label>
              <Input
                {...register("gstin")}
                id="publication-gstin"
                maxLength={20}
                aria-invalid={Boolean(errors.gstin)}
                aria-describedby={errors.gstin ? "publication-gstin-error" : undefined}
              />
              {errors.gstin && (
                <p className="text-sm text-destructive" id="publication-gstin-error" role="alert">
                  {errors.gstin.message}
                </p>
              )}
            </div>

            <div className="space-y-2 sm:col-span-2">
              <label className="text-sm font-medium" htmlFor="publication-address">Address</label>
              <Input
                {...register("address")}
                id="publication-address"
                aria-invalid={Boolean(errors.address)}
                aria-describedby={errors.address ? "publication-address-error" : undefined}
              />
              {errors.address && (
                <p className="text-sm text-destructive" id="publication-address-error" role="alert">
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
              {isSubmitting ? "Saving..." : isEditing ? "Save changes" : "Add publication"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
