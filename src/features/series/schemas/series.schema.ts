import { z } from "zod"
import type {
  DistributorSeriesCreate,
  SeriesCreate,
} from "@/features/series/types/series.types"

export const seriesSchema = z.object({
  publication_id: z.string().min(1, "Select a publication."),
  name: z.string().trim()
    .min(1, "Series name is required.")
    .max(150, "Series name must be 150 characters or fewer."),
  description: z.string(),
})

export type SeriesFormValues = z.infer<typeof seriesSchema>

export function toSeriesCreatePayload(values: SeriesFormValues): SeriesCreate {
  return {
    publication_id: values.publication_id,
    name: values.name.trim(),
    description: values.description.trim() || null,
  }
}

export const seriesAssignmentSchema = z.object({
  distributor_id: z.string().min(1, "Select a distributor."),
})

export type SeriesAssignmentFormValues = z.infer<typeof seriesAssignmentSchema>

export const seriesSelectionSchema = z.object({
  series_id: z.string().min(1, "Select a series."),
})

export type SeriesSelectionFormValues = z.infer<typeof seriesSelectionSchema>

export function toSeriesAssignmentPayload(
  values: SeriesAssignmentFormValues,
  seriesId: string
): DistributorSeriesCreate {
  return {
    distributor_id: values.distributor_id,
    series_id: seriesId,
  }
}
