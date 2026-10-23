import {
  EBookingPaymentMethod,
  IPayment
} from './payment.types'

export { EBookingPaymentMethod }

export interface IBookingRoom {
  id: number
  bookingId: number
  roomId: number
  roomNumber?: string | null
  roomName?: string | null
  roomTypeId?: number
  roomTypeName?: string | null
  unitPrice: number
  totalPrice: number
}

export interface IBookingItem {
  id: number
  bookingCode: string
  customerId: number
  customerName: string
  customerEmail?: string | null
  customerPhone?: string | null
  customerAddress?: string | null
  channel?: string | null
  saleStaff?: string | null
  checkInDate: string
  checkOutDate: string
  adultCount: number
  childCount: number
  babyCount: number
  roomCount: number
  roomTypeId?: number | null
  roomTypeName?: string | null
  isRoomAssigned: boolean
  unitPrice: number
  totalPrice: number
  surcharge: number
  discountAmount: number
  deposit: number
  payableAmount: number
  remainingAmount: number
  paymentMethod?: EBookingPaymentMethod | string | null
  requireInvoice: boolean
  isVatIncluded: boolean
  invoiceInfo?: string | null
  vatInvoiceCode?: string | null
  specialRequest?: string | null
  internalNote?: string | null
  status: string
  note?: string | null
  createdAt: string
  updatedAt?: string | null
  bookingRooms: IBookingRoom[]
  payments?: IPayment[]
}

export type TBookingTab =
  | 'ALL'
  | 'DEPOSITED'
  | 'IN_HOUSE'
  | 'PENDING'
  | 'CONFIRMED'
  | 'COMPLETED'

export interface IBookingFilterParams {
  tab?: string
  search?: string
  checkInDateFrom?: string
  checkInDateTo?: string
  roomTypeId?: number
  status?: string
  pageNumber: number
  pageSize: number
}

export interface IBookingCreateRequest {
  customerId: number
  customerName: string
  customerEmail?: string | null
  customerPhone?: string | null
  customerAddress?: string | null
  channel?: string | null
  saleStaff?: string | null
  checkInDate: string
  checkOutDate: string
  adultCount: number
  childCount: number
  babyCount: number
  roomCount: number
  roomTypeId?: number | null
  isRoomAssigned: boolean
  unitPrice: number
  surcharge: number
  discountAmount: number
  deposit: number
  paymentMethod?: EBookingPaymentMethod | string | null
  requireInvoice: boolean
  isVatIncluded: boolean
  invoiceInfo?: string | null
  vatInvoiceCode?: string | null
  specialRequest?: string | null
  internalNote?: string | null
  note?: string | null
  roomIds: number[]
}

export interface IBookingConfirmRequest {
  roomIds?: number[]
  saleStaff?: string | null
}

export interface IBookingPricePreviewRequest {
  roomTypeId: number
  checkInDate: string
  checkOutDate: string
  roomCount: number
  customUnitPrice?: number
}

export interface IDailyPriceDetail {
  date: string
  price: number
}

export interface IBookingPricePreviewResponse {
  roomTypeId: number
  roomTypeName?: string | null
  nights: number
  roomCount: number
  unitPrice: number
  totalPrice: number
  dailyPrices: IDailyPriceDetail[]
}
