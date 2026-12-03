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

// View phòng — danh sách fix cứng cho select
export const ROOM_VIEW_OPTIONS = [
  'View sông',
  'Không view',
  'View núi',
  'View biển',
  'View thung lũng',
  'View thành phố',
  'View vườn',
  'View hồ nước',
  'View ban công/sân hiên',
  'View bể bơi',
  'View cửa sổ/nội khu',
  'View chéo biển'
].map((v) => ({ label: v, value: v }))
