export interface IBookingNotificationItem {
  id: number
  bookingId: number
  bookingCode: string
  customerName: string
  type: 'EMAIL' | 'SMS' | string
  recipient: string
  subject?: string | null
  content: string
  status: string
  provider: string
  providerMessageId?: string | null
  sentAt?: string | null
  errorMessage?: string | null
  createdAt: string
  updatedAt?: string | null
}

export interface INotificationFilterParams {
  bookingId?: number
  type?: string
  status?: string
  search?: string
  pageNumber: number
  pageSize: number
}
