import { FC, useState } from 'react'
import { HistoryOutlined } from '@ant-design/icons'
import { Button, Empty, Popover, Spin } from 'antd'
import { ActivityLogsApi } from '../../logs/api/activity-logs.api'
import { ActivityLogResponse } from '../../logs/types/activity-log.types'

interface AuditLogPopoverProps {
  /** Module trong nhật ký hệ thống, VD: 'Hạng phòng' */
  module: string
  /** Từ khóa lọc log (thường là tên bản ghi) */
  keyword: string
}

/**
 * Nút xem nhanh log thao tác của 1 bản ghi (gắn vào cột STT).
 * Dữ liệu lấy từ Nhật ký hệ thống (ActivityLogs).
 */
const AuditLogPopover: FC<AuditLogPopoverProps> = ({ module, keyword }) => {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [logs, setLogs] = useState<ActivityLogResponse[]>([])

  const handleOpenChange = async (next: boolean) => {
    setOpen(next)
    if (!next) return
    try {
      setLoading(true)
      const response = await ActivityLogsApi.getAll({
        pageNumber: 1,
        pageSize: 5,
        module,
        search: keyword
      })
      if (response.data.status === 200 && response.data.data) {
        setLogs(response.data.data.items || [])
      } else {
        setLogs([])
      }
    } catch {
      setLogs([])
    } finally {
      setLoading(false)
    }
  }

  const content = (
    <div style={{ maxWidth: 340, maxHeight: 260, overflowY: 'auto' }}>
      {loading
        ? (
          <div style={{ textAlign: 'center', padding: '12px 0' }}>
            <Spin size="small"/>
          </div>
          )
        : logs.length === 0
          ? <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Chưa có log thao tác"/>
          : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {logs.map((log) => (
                <div key={log.id} style={{ fontSize: 12, lineHeight: 1.5, borderBottom: '1px dashed #f0f0f0', paddingBottom: 6 }}>
                  <div style={{ fontWeight: 600, color: '#173D2D' }}>{log.action || '—'}</div>
                  <div style={{ color: '#8c8c8c' }}>
                    {log.userName || 'Hệ thống'} · {log.createdAt ? new Date(log.createdAt).toLocaleString('vi-VN') : '—'}
                  </div>
                  {log.detail && <div style={{ color: '#595959' }}>{log.detail}</div>}
                </div>
              ))}
            </div>
            )}
    </div>
  )

  return (
    <Popover
      open={open}
      onOpenChange={handleOpenChange}
      content={content}
      title={`Log thao tác: ${keyword}`}
      trigger="click"
      placement="right"
    >
      <Button
        type="text"
        size="small"
        icon={<HistoryOutlined style={{ fontSize: 12 }}/>}
        title="Xem log thao tác"
        style={{ padding: 0, width: 18, height: 18, minWidth: 18, color: '#8c8c8c' }}
        onClick={(e) => e.stopPropagation()}
      />
    </Popover>
  )
}

export default AuditLogPopover
