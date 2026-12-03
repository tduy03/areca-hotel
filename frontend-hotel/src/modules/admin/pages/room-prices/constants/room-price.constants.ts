export const PRICE_TYPE_OPTIONS = [
  { label: 'Giá thường', value: 'DEFAULT' },
  { label: 'Giá cuối tuần', value: 'WEEKEND' },
  { label: 'Giá lễ', value: 'HOLIDAY' },
  { label: 'Giá đặc biệt', value: 'SPECIAL' },
  { label: 'Giá Đại lý', value: 'AGENCY' },
  { label: 'Giá OTA', value: 'OTA' },
  { label: 'Giá Walk-in', value: 'WALKIN' },
  { label: 'Giá Website', value: 'WEBSITE' },
  { label: 'Giá Công bố', value: 'PUBLISHED' },
  { label: 'Giá CORP', value: 'CORP' }
]

/** 6 loại giá fix cứng cho chế độ xem "Loại giá" trên trang Quỹ phòng - Giá phòng */
export const PRICE_TYPE_TABS = [
  { label: 'Giá Đại lý', value: 'AGENCY' },
  { label: 'Giá OTA', value: 'OTA' },
  { label: 'Giá Walk-in', value: 'WALKIN' },
  { label: 'Giá Website', value: 'WEBSITE' },
  { label: 'Giá Công bố', value: 'PUBLISHED' },
  { label: 'Giá CORP', value: 'CORP' }
]

/** Options cho select "Loại giá" ở chế độ xem theo Hạng phòng: Giá thường + 6 loại fix cứng */
export const ROOM_PRICE_VIEW_TYPE_OPTIONS = [
  { label: 'Giá thường', value: 'DEFAULT' },
  ...PRICE_TYPE_TABS
]

/** 3 chế độ "Xem theo" trên màn hình Quỹ phòng - Giá phòng */
export const ROOM_FUND_VIEW_OPTIONS = [
  { label: 'Hạng phòng', value: 'room-type' },
  { label: 'Kênh bán', value: 'channel' },
  { label: 'Loại giá', value: 'price-type' }
]

/** Kênh bán fix cứng: mỗi kênh ánh xạ tới 1 PriceType backend */
export const ROOM_FUND_CHANNEL_OPTIONS = [
  { label: 'Giá Đại lý', value: 'AGENCY', priceType: 'AGENCY' },
  { label: 'Giá OTA', value: 'OTA', priceType: 'OTA' },
  { label: 'Giá Walk-in', value: 'WALKIN', priceType: 'WALKIN' },
  { label: 'Giá Website', value: 'WEBSITE', priceType: 'WEBSITE' },
  { label: 'Giá Công bố', value: 'PUBLISHED', priceType: 'PUBLISHED' },
  { label: 'Giá CORP', value: 'CORP', priceType: 'CORP' }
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
    case 'HOLIDAY':
      return 'red'
    case 'SPECIAL':
      return 'purple'
    case 'AGENCY':
      return 'cyan'
    case 'OTA':
      return 'geekblue'
    case 'WALKIN':
      return 'green'
    case 'WEBSITE':
      return 'magenta'
    case 'PUBLISHED':
      return 'gold'
    case 'CORP':
      return 'volcano'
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
