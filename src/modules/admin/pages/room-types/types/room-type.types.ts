export interface IRoomImage {
  id: number
  roomTypeId: number
  imageUrl: string
  thumbnailUrl: string | null
  isPrimary: boolean
  sortOrder: number
}

export interface IAmenity {
  id: number
  code: string
  name: string
  icon: string | null
  description: string | null
  status: string
  sortOrder: number
  createdAt: string
  updatedAt: string | null
}

export interface IRoomType {
  id: number
  code: string
  name: string
  area: number | null
  bedrooms: number | null
  bathrooms: number | null
  beds: number | null
  bedType: string | null
  maxAdults: number | null
  maxChildren: number | null
  extraBeds: number | null
  description: string | null
  status: string
  vr360Url: string | null
  viewType: string | null
  createdAt: string
  updatedAt: string | null
  images: IRoomImage[]
  amenities: IAmenity[]
  roomCount: number
}

export interface IRoomTypeSummary {
  id: number
  code: string
  name: string
  imageUrl: string | null
  area: number | null
  beds: number | null
  bedType: string | null
  maxAdults: number | null
  status: string
}

export interface IRoomTypeImageRequest {
  imageUrl: string
  thumbnailUrl?: string | null
  isPrimary: boolean
  sortOrder: number
}

export interface IRoomTypeCreateRequest {
  code: string
  name: string
  area?: number | null
  bedrooms?: number | null
  bathrooms?: number | null
  beds?: number | null
  bedType?: string | null
  maxAdults?: number | null
  maxChildren?: number | null
  extraBeds?: number | null
  description?: string | null
  status: string
  vr360Url?: string | null
  viewType?: string | null
  images: IRoomTypeImageRequest[]
  amenityIds: number[]
}

export interface IRoomTypeUpdateRequest {
  code?: string
  name?: string
  area?: number | null
  bedrooms?: number | null
  bathrooms?: number | null
  beds?: number | null
  bedType?: string | null
  maxAdults?: number | null
  maxChildren?: number | null
  extraBeds?: number | null
  description?: string | null
  status?: string
  vr360Url?: string | null
  viewType?: string | null
  images?: IRoomTypeImageRequest[]
  amenityIds?: number[]
}

export interface IRoomTypeFilterParams {
  pageNumber?: number
  page?: number
  pageSize?: number
  keyword?: string
  search?: string
  status?: string
  hasRooms?: boolean
  sortBy?: string
  isDescending?: boolean
}

export interface IAmenityCreateRequest {
  code: string
  name: string
  icon?: string | null
  description?: string | null
  status: string
  sortOrder: number
}

export interface IAmenityUpdateRequest {
  code?: string
  name?: string
  icon?: string | null
  description?: string | null
  status?: string
  sortOrder?: number
}

export interface IAmenityFilterParams {
  pageNumber?: number
  page?: number
  pageSize?: number
  keyword?: string
  search?: string
  status?: string
  sortBy?: string
  isDescending?: boolean
}

export interface IPagedResult<T> {
  items: T[]
  totalCount: number
  pageNumber: number
  pageSize: number
  totalPages: number
  hasPreviousPage: boolean
  hasNextPage: boolean
}
