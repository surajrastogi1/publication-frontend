import { z } from "zod"
import type { PublicationCreate } from "@/features/publications/types/publication.types"

export const publicationSchema = z.object({
  name: z.string().trim()
    .min(2, "Publication name must contain at least 2 characters.")
    .max(200, "Publication name must be 200 characters or fewer."),
  contact_person: z.string().trim()
    .max(120, "Contact person must be 120 characters or fewer."),
  phone: z.string().trim()
    .max(20, "Phone number must be 20 characters or fewer."),
  email: z.string().trim()
    .refine((value) => value === "" || z.email().safeParse(value).success, {
      message: "Enter a valid email address.",
    }),
  gstin: z.string().trim()
    .max(20, "GSTIN must be 20 characters or fewer."),
  address: z.string().trim(),
})

export type PublicationFormValues = z.infer<typeof publicationSchema>

export function toPublicationPayload(values: PublicationFormValues): PublicationCreate {
  const nullableText = (value: string) => value.trim() || null

  return {
    name: values.name.trim(),
    contact_person: nullableText(values.contact_person),
    phone: nullableText(values.phone),
    email: nullableText(values.email),
    gstin: nullableText(values.gstin),
    address: nullableText(values.address),
  }
}
