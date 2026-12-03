export interface IRoomTypeSummary {
  id: number
  code: string
  name: string
  imageUrl?: string | null
  area?: number | null
  beds?: number | null
  bedrooms?: number | null
  bathrooms?: number | null
  maxAdults?: number | null
  maxChildren?: number | null
  extraBeds?: number | null
  status: string
}

export type TRoomStatus = 'AVAILABLE' | 'OCCUPIED' | 'RESERVED' | 'MAINTENANCE' | 'BLOCKED'

export interface IRoom {
  id: number
  roomTypeId: number
  roomNumber: string
  roomName?: string | null
  floor?: string | null
  status: string
  note?: string | null
  createdAt: string
  updatedAt?: string | null
  roomType?: IRoomTypeSummary | null
}

export interface IRoomCreateRequest {
  roomTypeId: number
  roomNumber: string
  roomName?: string | null
  floor?: string | null
  status: string
  note?: string | null
}

export interface IRoomUpdateRequest {
  roomTypeId?: number
  roomNumber?: string
  roomName?: string | null
  floor?: string | null
  status?: string
  note?: string | null
}

export interface IRoomFilterRequest {
  pageNumber: number
  pageSize: number
  keyword?: string
  roomTypeId?: number
  floor?: string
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

export interface IRoomOption {
  id: number
  roomNumber: string
  roomName?: string | null
  floor?: string | null
  roomTypeId: number
  roomTypeName?: string | null
  status: string
}
