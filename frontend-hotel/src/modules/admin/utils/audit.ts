import { ActivityLogsApi } from '../pages/logs/api/activity-logs.api'

/**
 * Ghi nhật ký hệ thống.
 * - Ưu tiên ghi lên backend (POST /api/admin/activitylogs) - lưu vào DB kèm user/IP.
 * - Nếu backend lỗi/offline: dự phòng ghi vào localStorage để không mất thông tin.
 * - Đây là hàm fire-and-forget, không chặn luồng UI.
 */
export interface AuditEntry {
  module: string
  action: string
  entityId?: string
  detail?: string
}

const FALLBACK_KEY = 'admin_audit_logs'
const MAX_FALLBACK = 500

function pushFallback(module: string, action: string, detail?: string) {
  try {
    const existing = JSON.parse(
      localStorage.getItem(FALLBACK_KEY) || '[]'
    ) as Array<{
      module: string
      action: string
      detail?: string
      createdAt: string
    }>
    existing.push({
      module,
      action,
      detail,
      createdAt: new Date().toISOString()
    })
    localStorage.setItem(
      FALLBACK_KEY,
      JSON.stringify(existing.slice(-MAX_FALLBACK))
    )
  } catch {
    // bỏ qua nếu không ghi được
  }
}

export function audit(
  module: string,
  action: string,
  detail?: string
): void {
  try {
    ActivityLogsApi.create({ module, action, detail }).catch(() => {
      pushFallback(module, action, detail)
    })
  } catch {
    pushFallback(module, action, detail)
  }
}
