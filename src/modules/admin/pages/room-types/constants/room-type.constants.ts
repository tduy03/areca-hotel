import { getNumberWithCommas } from 'src/constants'

export const ROOM_TYPE_STATUS_OPTIONS = [
  { label: 'Hoạt động', value: 'ACTIVE' },
  { label: 'Không hoạt động', value: 'INACTIVE' }
]

export const AMENITY_STATUS_OPTIONS = [
  { label: 'Hoạt động', value: 'ACTIVE' },
  { label: 'Không hoạt động', value: 'INACTIVE' }
]

export const roomStatusColor = (status: string): string =>
  status === 'ACTIVE' ? 'green' : 'red'

export const amenityStatusColor = roomStatusColor

export const formatPrice = (value: number | null | undefined): string =>
  getNumberWithCommas(Number(value || 0)) + 'đ'

export const IMAGE_FOLDER = 'room-types'
