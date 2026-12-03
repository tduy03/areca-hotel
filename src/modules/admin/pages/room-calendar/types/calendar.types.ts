export interface IBookingRoom {
  id: number
  bookingId: number
  roomId: number
  roomNumber?: string | null
  unitPrice: number
  totalPrice: number
}

export interface IBooking {
  id: number
  bookingCode: string
  customerName: string
  customerEmail?: string | null
  customerPhone?: string | null
  checkInDate: string
  checkOutDate: string
  adultCount: number
  childCount: number
  totalPrice: number
  paidAmount?: number | null
  status: string
  note?: string | null
  createdAt: string
  updatedAt?: string | null
  bookingRooms: IBookingRoom[]
}

export interface ICalendarRoomDay {
  date: string
  roomId: number
  isOccupied: boolean
  isReserved: boolean
  isAvailable: boolean
  bookingId?: number | null
  bookingCode?: string | null
  customerName?: string | null
  roomStatus: string
}

export interface ICalendarRoom {
  roomId: number
  roomNumber: string
  roomName?: string | null
  floor?: string | null
  roomStatus: string
  roomTypeId: number
  roomTypeName?: string | null
  days: ICalendarRoomDay[]
}

export interface ICalendarResponse {
  startDate: string
  endDate: string
  dates: string[]
  rooms: ICalendarRoom[]
  bookings: IBooking[]
}

export type TCalendarView = 'day' | 'week' | 'month'

export type TCalendarRoomState =
  | 'AVAILABLE'
  | 'RESERVED'
  | 'OCCUPIED'
  | 'MAINTENANCE'
  | 'CLEANING'
  | 'OUT_OF_SERVICE'
  | 'BLOCKED'

export interface IBookingCreateRequest {
  customerName: string
  customerEmail?: string | null
  customerPhone?: string | null
  checkInDate: string
  checkOutDate: string
  adultCount: number
  childCount: number
  note?: string | null
  roomIds: number[]
}

export interface IBookingRescheduleRequest {
  checkInDate: string
  checkOutDate: string
}

export interface IBookingChangeRoomRequest {
  roomId: number
  newRoomId: number
}

export interface IBookingStatusRequest {
  status: string
}

/** Payload ghi nhận thanh toán tại quầy (POST .../bookings/{id}/payment/record). */
export interface IPaymentRecordRequest {
  /** DEPOSIT | REMAINING — để trống backend tự suy ra. */
  type?: string
  /** CASH | BANK_TRANSFER | POS | PAYOS */
  method: string
  amount: number
  note?: string | null
}

/** Chi tiết booking (superset của IBooking) khi tải đủ số tiền thanh toán. */
export interface IBookingPaymentDetail extends IBooking {
  payableAmount?: number
  remainingAmount?: number
  payments?: unknown[]
}
