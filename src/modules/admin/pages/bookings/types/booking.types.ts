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
  /** Thời điểm thực tế nhận phòng riêng của phòng này (null nếu chưa nhận). */
  checkInAt?: string | null
  /** Thời điểm thực tế trả phòng riêng của phòng này (null nếu chưa trả). */
  checkOutAt?: string | null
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
  /** Tổng số tiền đã thực thu (= deposit, từ backend). */
  paidAmount?: number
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
  | 'CHECK_IN_TODAY'
  | 'CHECK_OUT_TODAY'
  | 'IN_HOUSE'
  | 'TEMP_HOLD'
  | 'PENDING'
  | 'CONFIRMED'
  | 'COMPLETED'
  | 'CANCELLED'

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

export interface IBookingRoomLineRequest {
  roomTypeId?: number | null
  roomCount?: number
  roomIds?: number[]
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
  roomLines?: IBookingRoomLineRequest[]
}

export interface IBookingUpdateRequest extends Omit<IBookingCreateRequest, 'customerId'> {
  customerId?: number | null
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
