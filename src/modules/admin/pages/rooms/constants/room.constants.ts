export const ROOM_STATUS_OPTIONS = [
  { label: 'Có sẵn', value: 'AVAILABLE' },
  { label: 'Đang ở', value: 'OCCUPIED' },
  { label: 'Đã đặt trước', value: 'RESERVED' },
  { label: 'Bảo trì', value: 'MAINTENANCE' },
  { label: 'Khóa', value: 'BLOCKED' }
]

export const roomStatusColor = (status?: string) => {
  switch (status) {
    case 'AVAILABLE':
      return 'green'
    case 'OCCUPIED':
      return 'red'
    case 'RESERVED':
      return 'orange'
    case 'MAINTENANCE':
      return 'purple'
    case 'BLOCKED':
      return 'default'
    default:
      return 'default'
  }
}

export const roomStatusLabel = (status?: string) => {
  const found = ROOM_STATUS_OPTIONS.find((s) => s.value === status)
  return found ? found.label : status || '—'
}

export const IMAGE_FOLDER = 'rooms'
