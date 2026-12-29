export interface Series {
  id: string
  publication_id: string
  name: string
  description: string | null
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface SeriesCreate {
  publication_id: string
  name: string
  description?: string | null
}

export interface SeriesUpdate {
  name?: string | null
  description?: string | null
  is_active?: boolean | null
}

export interface SeriesListParams {
  publication_id?: string
  search?: string
  include_inactive?: boolean
  skip?: number
  limit?: number
}

export interface DistributorSeriesAssignment {
  id: string
  distributor_id: string
  series_id: string
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface DistributorSeriesCreate {
  distributor_id: string
  series_id: string
}

export interface Distributor {
  id: string
  name: string
  business_name: string | null
  phone: string | null
  email: string | null
  gstin: string | null
  city: string | null
  state: string | null
  address: string | null
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface SeriesDistributorAssignment {
  assignment: DistributorSeriesAssignment
  distributor: Distributor | null
}
