import { z } from "zod"
import type { DistributorCreate } from "@/features/distributors/types/distributor.types"

export const distributorSchema = z.object({
  name: z.string().trim()
    .min(2, "Distributor name must contain at least 2 characters.")
    .max(200, "Distributor name must be 200 characters or fewer."),
  business_name: z.string().trim()
    .max(200, "Business name must be 200 characters or fewer."),
  phone: z.string().trim()
    .max(20, "Phone number must be 20 characters or fewer."),
  email: z.string().trim()
    .refine((value) => value === "" || z.email().safeParse(value).success, {
      message: "Enter a valid email address.",
    }),
  gstin: z.string().trim()
    .max(20, "GSTIN must be 20 characters or fewer."),
  city: z.string().trim()
    .max(100, "City must be 100 characters or fewer."),
  state: z.string().trim()
    .max(100, "State must be 100 characters or fewer."),
  address: z.string().trim(),
})

export type DistributorFormValues = z.infer<typeof distributorSchema>

export function toDistributorPayload(values: DistributorFormValues): DistributorCreate {
  const nullableText = (value: string) => value.trim() || null

  return {
    name: values.name.trim(),
    business_name: nullableText(values.business_name),
    phone: nullableText(values.phone),
    email: nullableText(values.email),
    gstin: nullableText(values.gstin),
    city: nullableText(values.city),
    state: nullableText(values.state),
    address: nullableText(values.address),
  }
}
