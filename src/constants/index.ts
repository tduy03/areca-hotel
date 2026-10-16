import { ESortType } from './enum'

export const AUTH_FALLBACK_KEY = '_fall_back_url'

// date time
export const FORMAT_DATE = 'YYYY.MM.DD'
export const FORMAT_DATE_TIME = 'YYYY.MM.DD HH:mm:ss'
export const FORMAT_DATE_TIME_2 = 'YYYY.MM.DD HH:mm'
export const FORMAT_DATE_DASH = 'YYYY-MM-DD'
export const FORMAT_DATE_TIME_DASH = 'YYYY-MM-DD HH:mm:ss'
export const FORMAT_DATE_TIME_DASH_2 = 'YYYY-MM-DD HH:mm'

export const IMAGE_EXTENSIONS = 'image/png,image/jpeg,image/gif'
export const MEDIA_EXTENSIONS = 'image/*,video/*'
export const FILE_EXTENSIONS = '.csv'
export const ALL_FILE = 'PDF, PNG, DOC, XLS, CSV, JPEG, DOCX, XLSX'

export const SORT_TYPE = {
  [ESortType.ACS]: 'asc',
  [ESortType.DESC]: 'desc'
}

export const LIMIT_DEFAULT = 25
export const LIMIT_OPTION_DEFAULT = 20

export const getNumberWithCommas = (val: number) => {
  return val ? val.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',') : '0'
}

export const DAYS_OF_MONTH = [
  0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21,
  22, 23, 24, 25, 26, 27, 28, 29, 30
]

export const HOURS_OF_DAY = [
  0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21,
  22, 23
]

export const MINUTES_OF_HOUR = [
  0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21,
  22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40,
  41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55, 56, 57, 58, 59
]

export const PROGRESS_PERCENT = [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100]
