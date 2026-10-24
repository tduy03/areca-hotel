export enum EBookingPaymentMethod {
  ONLINE = 'ONLINE',
  COUNTER = 'COUNTER'
}

export enum EPaymentMethod {
  CASH = 'CASH',
  BANK_TRANSFER = 'BANK_TRANSFER',
  POS = 'POS',
  PAYOS = 'PAYOS'
}

export enum EPaymentType {
  DEPOSIT = 'DEPOSIT',
  REMAINING = 'REMAINING'
}

export enum EPaymentStatus {
  SUCCESS = 'SUCCESS',
  PENDING = 'PENDING',
  FAILED = 'FAILED',
  REFUNDED = 'REFUNDED'
}

export interface IPayment {
  id: number
  bookingId: number
  bookingCode?: string
  type: EPaymentType
  method: EPaymentMethod
  amount: number
  status: EPaymentStatus
  note?: string | null
  createdAt: string
  createdBy?: string | null
}

export interface IPaymentCreateRequest {
  bookingId: number
  type: EPaymentType
  method: EPaymentMethod
  amount: number
  note?: string | null
}

export interface IPaymentListParams {
  bookingId?: number
  pageNumber: number
  pageSize: number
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

export const BOOKING_PAYMENT_METHOD_LABELS: Record<EBookingPaymentMethod, string> = {
  [EBookingPaymentMethod.ONLINE]: 'Trực tuyến',
  [EBookingPaymentMethod.COUNTER]: 'Tại quầy'
}

export const PAYMENT_METHOD_LABELS: Record<EPaymentMethod, string> = {
  [EPaymentMethod.CASH]: 'Tiền mặt',
  [EPaymentMethod.BANK_TRANSFER]: 'Chuyển khoản',
  [EPaymentMethod.POS]: 'POS / Thẻ',
  [EPaymentMethod.PAYOS]: 'PayOS / QR'
}

/** Nhãn cho mã hình thức thanh toán gửi từ trang checkout website công khai */
export const WEBSITE_PAYMENT_METHOD_LABELS: Record<string, string> = {
  vietqr: 'Chuyển khoản VietQR (online)',
  hotel: 'Thanh toán tại quầy'
}

export const PAYMENT_TYPE_LABELS: Record<EPaymentType, string> = {
  [EPaymentType.DEPOSIT]: 'Đặt cọc',
  [EPaymentType.REMAINING]: 'Thanh toán phần còn lại'
}

export const PAYMENT_STATUS_LABELS: Record<EPaymentStatus, string> = {
  [EPaymentStatus.SUCCESS]: 'Thành công',
  [EPaymentStatus.PENDING]: 'Đang chờ',
  [EPaymentStatus.FAILED]: 'Thất bại',
  [EPaymentStatus.REFUNDED]: 'Đã hoàn'
}

export const PAYMENT_STATUS_COLORS: Record<EPaymentStatus, string> = {
  [EPaymentStatus.SUCCESS]: 'green',
  [EPaymentStatus.PENDING]: 'orange',
  [EPaymentStatus.FAILED]: 'red',
  [EPaymentStatus.REFUNDED]: 'default'
}
