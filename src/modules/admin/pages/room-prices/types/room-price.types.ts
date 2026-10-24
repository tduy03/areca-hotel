export interface IRoomPrice {
  id: number
  roomTypeId: number
  roomTypeName?: string | null
  name: string
  startDate: string
  endDate: string
  price: number
  priceType: string
  priority: number
  status: string
  createdAt: string
  updatedAt?: string | null
}

export interface IRoomPriceCreateRequest {
  roomTypeId: number
  name?: string | null
  startDate: string
  endDate: string
  price: number
  priceType: string
  priority: number
  status: string
}

export interface IRoomPriceUpdateRequest {
  roomTypeId?: number
  name?: string | null
  startDate?: string
  endDate?: string
  price?: number
  priceType?: string
  priority?: number
  status?: string
}

export interface IRoomPriceFilterRequest {
  pageNumber: number
  pageSize: number
  roomTypeId?: number
  fromDate?: string
  toDate?: string
  priceType?: string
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

export interface IRoomTypeSummary {
  id: number
  code: string
  name: string
  imageUrl?: string | null
  area?: number | null
  beds?: number | null
  maxAdults?: number | null
  status: string
  /** Tổng số phòng thuộc hạng phòng (backend fill ở API calendar giá) */
  roomCount?: number
}

export interface IRoomPriceCalendarCell {
  date: string
  roomTypeId: number
  roomTypeName?: string | null
  price?: number | null
  priceType?: string | null
  roomPriceId?: number | null
  isWeekend: boolean
  /** Chỉ dùng ở frontend: ngày kết thúc khi mở modal cập nhật theo khoảng */
  endDate?: string
}

export interface IRoomPriceCalendarResponse {
  roomTypes: IRoomTypeSummary[]
  cells: IRoomPriceCalendarCell[]
}

export interface IUpdatePriceRangeRequest {
  roomTypeId: number
  startDate: string
  endDate: string
  price: number
  priceType: string
  priority: number
  name?: string | null
  overrideExisting: boolean
}

export interface IRoomInventoryDay {
  date: string
  roomTypeId: number
  roomTypeName?: string | null
  totalRooms: number
  soldCount: number
  heldCount: number
  outOfOrderCount: number
  closedCount: number
  availableCount: number
  occupancyRate: number
  extraBedCount: number
}

export interface IRoomInventoryResponse {
  roomTypes: IRoomTypeSummary[]
  days: IRoomInventoryDay[]
}

export interface IRoomInventoryCloseItem {
  roomTypeId: number
  date: string
  closedCount: number
}

export interface IBulkCloseInventoryRequest {
  fromDate: string
  toDate: string
  roomTypeId?: number
  closeAll: boolean
}
