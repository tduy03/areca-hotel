export interface PagedResult<T> {
  items: T[]
  totalCount: number
  pageNumber: number
  pageSize: number
  totalPages: number
}

export interface ActivityLogResponse {
  id: number
  userId?: number | null
  userName?: string | null
  module?: string | null
  action?: string | null
  entityId?: string | null
  detail?: string | null
  ipAddress?: string | null
  userAgent?: string | null
  createdAt: string
}

export interface CreateActivityLogRequest {
  module?: string | null
  action: string
  entityId?: string | null
  detail?: string | null
}

export interface GetActivityLogsRequest {
  pageNumber: number
  pageSize: number
  search?: string
  module?: string
  action?: string
  userName?: string
  fromDate?: string
  toDate?: string
}

export interface ClearActivityLogsRequest {
  module?: string
}
