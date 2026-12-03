import type { TCalendarRoomState } from '../types/calendar.types'

export const CALENDAR_ACTIVE_BOOKING_STATUSES = ['PENDING', 'CONFIRMED', 'CHECKED_IN']

export const bookingStatusLabel = (status?: string) => {
  const map: Record<string, string> = {
    PENDING: 'Đơn xử lý',
    CONFIRMED: 'Đơn xác nhận',
    CHECKED_IN: 'Đang lưu trú',
    CHECKED_OUT: 'Hoàn thành',
    COMPLETED: 'Hoàn thành',
    CANCELLED: 'Đã hủy'
  }
  return map[status || ''] || status || '—'
}

export const bookingStatusColor = (status?: string) => {
  switch (status) {
    case 'PENDING':
      return '#fa8c16'
    case 'CONFIRMED':
      return '#52c41a'
    case 'CHECKED_IN':
      return '#1677ff'
    case 'CHECKED_OUT':
      return '#8c8c8c'
    case 'CANCELLED':
      return '#bfbfbf'
    default:
      return '#8c8c8c'
  }
}

export const ROOM_STATE_OPTIONS: { label: string; value: TCalendarRoomState }[] = [
  { label: 'Có sẵn', value: 'AVAILABLE' },
  { label: 'Đã đặt trước', value: 'RESERVED' },
  { label: 'Đang ở', value: 'OCCUPIED' },
  { label: 'Dọn dẹp', value: 'CLEANING' },
  { label: 'Bảo trì', value: 'MAINTENANCE' },
  { label: 'Ngừng phục vụ', value: 'OUT_OF_SERVICE' }
]

export const roomStateLabel = (status?: string) => {
  const found = ROOM_STATE_OPTIONS.find((s) => s.value === status)
  return found ? found.label : status || '—'
}

export const roomStateCellColor = (status?: string) => {
  switch (status) {
    case 'AVAILABLE':
      return '#f0fff4'
    case 'RESERVED':
      return '#fff7e6'
    case 'OCCUPIED':
      return '#fff1f0'
    case 'CLEANING':
      return '#e6f4ff'
    case 'MAINTENANCE':
      return '#f9f0ff'
    case 'OUT_OF_SERVICE':
    case 'BLOCKED':
      return '#fafafa'
    default:
      return '#ffffff'
  }
}

export const roomDotColor = (status?: string) => {
  switch (status) {
    case 'AVAILABLE':
      return '#52c41a'
    case 'RESERVED':
      return '#fa8c16'
    case 'OCCUPIED':
      return '#f5222d'
    case 'CLEANING':
      return '#1677ff'
    case 'MAINTENANCE':
      return '#722ed1'
    case 'OUT_OF_SERVICE':
    case 'BLOCKED':
      return '#8c8c8c'
    default:
      return '#8c8c8c'
  }
}

export const roomStateTagColor = (status?: string) => {
  switch (status) {
    case 'AVAILABLE':
      return 'green'
    case 'RESERVED':
      return 'orange'
    case 'OCCUPIED':
      return 'red'
    case 'CLEANING':
      return 'blue'
    case 'MAINTENANCE':
      return 'purple'
    case 'OUT_OF_SERVICE':
    case 'BLOCKED':
      return 'default'
    default:
      return 'default'
  }
}

export const ROOM_LEFT_COLUMN_WIDTH = 220
export const TIMELINE_ROW_HEIGHT = 44
export const TIMELINE_HEADER_HEIGHT = 56
