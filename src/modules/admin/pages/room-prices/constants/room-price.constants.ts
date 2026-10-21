export const PRICE_TYPE_OPTIONS = [
  { label: 'Giá thường', value: 'DEFAULT' },
  { label: 'Giá cuối tuần', value: 'WEEKEND' }
]

export const PRICE_STATUS_OPTIONS = [
  { label: 'Áp dụng', value: 'ACTIVE' },
  { label: 'Ngưng áp dụng', value: 'INACTIVE' }
]

export const priceTypeColor = (type?: string) => {
  switch (type) {
    case 'WEEKEND':
      return 'orange'
    case 'DEFAULT':
      return 'blue'
    default:
      return 'default'
  }
}

export const priceTypeLabel = (type?: string) => {
  const found = PRICE_TYPE_OPTIONS.find((s) => s.value === type)
  return found ? found.label : type || '—'
}

export const priceStatusColor = (status?: string) =>
  status === 'ACTIVE' ? 'green' : 'red'

export const priceStatusLabel = (status?: string) =>
  status === 'ACTIVE' ? 'Áp dụng' : 'Ngưng áp dụng'

export const formatPrice = (price?: number | null) => {
  if (price === null || price === undefined) return '—'
  return `${price.toLocaleString('vi-VN')} đ`
}

export const PRICE_CALENDAR_DEFAULT_RANGE = 7
export const PRICE_CALENDAR_MAX_DAYS = 62
