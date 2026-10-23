export interface ICustomer {
  id: number
  fullName: string
  email?: string | null
  phone?: string | null
  address?: string | null
  idCard?: string | null
  dateOfBirth?: string | null
  gender?: 'MALE' | 'FEMALE' | 'OTHER' | null
  note?: string | null
  createdAt: string
  updatedAt?: string | null
  bookingCount: number
  totalSpent: number
  lastBookingAt?: string | null
}

export interface ICustomerCreateRequest {
  fullName: string
  email?: string | null
  phone?: string | null
  address?: string | null
  idCard?: string | null
  dateOfBirth?: string | null
  gender?: 'MALE' | 'FEMALE' | 'OTHER' | null
  note?: string | null
}

export interface ICustomerUpdateRequest {
  fullName?: string
  email?: string | null
  phone?: string | null
  address?: string | null
  idCard?: string | null
  dateOfBirth?: string | null
  gender?: 'MALE' | 'FEMALE' | 'OTHER' | null
  note?: string | null
}

export interface ICustomerFilterParams {
  pageNumber: number
  pageSize: number
  keyword?: string
  gender?: string
  hasBooking?: boolean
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

export interface ICustomerBookingSummary {
  id: number
  bookingCode: string
  checkInDate: string
  checkOutDate: string
  roomTypeName?: string | null
  roomCount: number
  payableAmount: number
  deposit: number
  remainingAmount: number
  status: string
  createdAt: string
}
