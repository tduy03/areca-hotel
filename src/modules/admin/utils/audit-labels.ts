/**
 * Nhãn hiển thị + màu tag cho từng "phân mục" của nhật ký hệ thống.
 * Key phải khớp với giá trị "module" mà các trang admin gửi qua audit().
 */
export const MODULE_LABELS: Record<string, string> = {
  'Đăng nhập': 'Đăng nhập',
  'Đăng xuất': 'Đăng xuất',
  'Tổng quan': 'Tổng quan',
  'Người dùng': 'Người dùng',
  'Phân quyền': 'Phân quyền',
  'Cấu hình': 'Cấu hình hệ thống',
  'Cấu hình hệ thống': 'Cấu hình hệ thống',
  'Nhật ký': 'Nhật ký hệ thống',
  'Nhật ký hệ thống': 'Nhật ký hệ thống',
  'Loại phòng': 'Loại phòng',
  'Tiện nghi': 'Tiện nghi',
  Phòng: 'Phòng',
  'Giá phòng': 'Giá phòng',
  'Calendar phòng': 'Calendar phòng',
  'Hệ thống': 'Hệ thống'
}

export const MODULE_COLORS: Record<string, string> = {
  'Đăng nhập': 'blue',
  'Đăng xuất': 'default',
  'Tổng quan': 'geekblue',
  'Người dùng': 'geekblue',
  'Phân quyền': 'gold',
  'Cấu hình': 'geekblue',
  'Cấu hình hệ thống': 'geekblue',
  'Nhật ký': 'default',
  'Nhật ký hệ thống': 'default',
  'Loại phòng': 'cyan',
  'Tiện nghi': 'cyan',
  Phòng: 'green',
  'Giá phòng': 'orange',
  'Calendar phòng': 'purple',
  'Hệ thống': 'default'
}

export function moduleLabel(moduleKey?: string): string {
  if (!moduleKey) return 'Hệ thống'
  return MODULE_LABELS[moduleKey] || moduleKey
}

export function moduleColor(moduleKey?: string): string {
  if (!moduleKey) return 'default'
  return MODULE_COLORS[moduleKey] || 'default'
}

/**
 * Map AdminSection -> tên phân mục hiển thị.
 */
export const SECTION_MODULES: Record<string, string> = {
  overview: 'Tổng quan',
  users: 'Người dùng',
  permissions: 'Phân quyền',
  logs: 'Nhật ký hệ thống',
  'room-types': 'Loại phòng',
  rooms: 'Phòng',
  'room-prices': 'Giá phòng',
  'room-calendar': 'Calendar phòng'
}

export function sectionModule(section?: string): string {
  if (!section) return 'Hệ thống'
  return SECTION_MODULES[section] || section
}
