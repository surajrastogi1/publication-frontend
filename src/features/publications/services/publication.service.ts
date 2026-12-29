import { api } from "@/lib/axios"
import type {
  Publication,
  PublicationCreate,
  PublicationListParams,
  PublicationPurchaseInvoice,
  PublicationSeries,
  PublicationUpdate,
} from "@/features/publications/types/publication.types"

export async function getPublications(params: PublicationListParams = {}) {
  const { data } = await api.get<Publication[]>("/publications", { params })
  return data
}

export async function getPublicationById(publicationId: string) {
  const { data } = await api.get<Publication>(`/publications/${publicationId}`)
  return data
}

export async function createPublication(payload: PublicationCreate) {
  const { data } = await api.post<Publication>("/publications", payload)
  return data
}

export async function updatePublication(publicationId: string, payload: PublicationUpdate) {
  const { data } = await api.patch<Publication>(`/publications/${publicationId}`, payload)
  return data
}

export async function deactivatePublication(publicationId: string) {
  const { data } = await api.delete<Publication>(`/publications/${publicationId}`)
  return data
}

export async function getPublicationSeries(publicationId: string) {
  const { data } = await api.get<PublicationSeries[]>("/series", {
    params: {
      publication_id: publicationId,
      include_inactive: true,
      skip: 0,
      limit: 200,
    },
  })
  return data
}

export async function getPublicationPurchaseInvoices(publicationId: string) {
  const { data } = await api.get<PublicationPurchaseInvoice[]>("/purchase-invoices", {
    params: {
      publication_id: publicationId,
      skip: 0,
      limit: 10,
    },
  })
  return data
}
