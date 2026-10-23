import { FC, useCallback, useEffect, useState } from 'react'
import {
  Button,
  Card,
  Input,
  Modal,
  Select,
  Space,
  Table,
  Tag,
  Tooltip,
  Typography,
  type TableColumnsType
} from 'antd'
import {
  EyeOutlined,
  ReloadOutlined,
  SearchOutlined,
  SendOutlined
} from '@ant-design/icons'
import dayjs from 'dayjs'
import { notify } from 'src/utils/notify.util'
import { ENotify } from 'src/constants/enum'
import { NotificationApi } from './api/notification.api'
import { IBookingNotificationItem } from './types/notification.types'

const { Text } = Typography

const STATUS_CONFIG: Record<string, { color: string; label: string }> = {
  PENDING: { color: 'gold', label: 'Đang chờ gửi' },
  SENT: { color: 'green', label: 'Đã gửi' },
  FAILED: { color: 'red', label: 'Thất bại' },
  SKIPPED: { color: 'default', label: 'Bỏ qua' }
}

const TYPE_CONFIG: Record<string, { color: string; label: string }> = {
  EMAIL: { color: 'blue', label: 'Email' },
  SMS: { color: 'purple', label: 'SMS' }
}

const NotificationsPage: FC = () => {
  const [items, setItems] = useState<IBookingNotificationItem[]>([])
  const [loading, setLoading] = useState(false)
  const [pageNumber, setPageNumber] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [totalCount, setTotalCount] = useState(0)

  const [search, setSearch] = useState('')
  const [type, setType] = useState<string | undefined>(undefined)
  const [status, setStatus] = useState<string | undefined>(undefined)
  const [detail, setDetail] = useState<IBookingNotificationItem | null>(null)
  const [detailOpen, setDetailOpen] = useState(false)

  const fetchList = useCallback(async () => {
    try {
      setLoading(true)
      const res = await NotificationApi.getList({
        search: search.trim() || undefined,
        type,
        status,
        pageNumber,
        pageSize
      })

      if (res.data?.status === 200 && res.data.data) {
        setItems(res.data.data.items || [])
        setTotalCount(res.data.data.totalCount || 0)
      } else {
        setItems([])
        setTotalCount(0)
      }
    } catch (err: any) {
      notify({
        type: ENotify.ERROR,
        message: err?.response?.data?.message || 'Lỗi khi tải danh sách thông báo'
      })
    } finally {
      setLoading(false)
    }
  }, [search, type, status, pageNumber, pageSize])

  useEffect(() => {
    fetchList()
  }, [fetchList])

  const handleResend = (record: IBookingNotificationItem) => {
    if (record.status === 'SENT') return

    Modal.confirm({
      title: 'Gửi lại thông báo',
      content: `Bạn có chắc muốn đưa thông báo ${TYPE_CONFIG[record.type]?.label || record.type} cho đơn ${record.bookingCode} vào hàng đợi gửi lại không?`,
      okText: 'Gửi lại',
      cancelText: 'Hủy',
      onOk: async () => {
        try {
          const res = await NotificationApi.resend(record.id)
          if (res.data?.status === 200) {
            notify({ type: ENotify.SUCCESS, message: res.data.message || 'Đã thêm vào hàng đợi gửi lại' })
            fetchList()
          } else {
            notify({ type: ENotify.ERROR, message: res.data?.message || 'Gửi lại thất bại' })
          }
        } catch (err: any) {
          notify({
            type: ENotify.ERROR,
            message: err?.response?.data?.message || 'Lỗi khi gửi lại thông báo'
          })
        }
      }
    })
  }

  const openDetail = (record: IBookingNotificationItem) => {
    setDetail(record)
    setDetailOpen(true)
  }

  const columns: TableColumnsType<IBookingNotificationItem> = [
    {
      title: 'Mã đặt phòng',
      dataIndex: 'bookingCode',
      key: 'bookingCode',
      width: 140,
      render: (value: string) => <Text strong>{value}</Text>
    },
    {
      title: 'Khách hàng',
      dataIndex: 'customerName',
      key: 'customerName',
      width: 160,
      ellipsis: true,
      render: (value: string) => value || '—'
    },
    {
      title: 'Loại',
      dataIndex: 'type',
      key: 'type',
      width: 90,
      render: (value: string) => {
        const cfg = TYPE_CONFIG[value]
        return <Tag color={cfg?.color || 'default'}>{cfg?.label || value}</Tag>
      }
    },
    {
      title: 'Người nhận',
      dataIndex: 'recipient',
      key: 'recipient',
      width: 200,
      ellipsis: true,
      render: (value: string) => (
        <Tooltip title={value}>
          <span>{value}</span>
        </Tooltip>
      )
    },
    {
      title: 'Nội dung',
      key: 'content',
      width: 280,
      ellipsis: true,
      render: (_: unknown, record: IBookingNotificationItem) => (
        <Tooltip title={record.type === 'EMAIL' ? record.subject : record.content}>
          <span>{record.type === 'EMAIL' ? record.subject : record.content}</span>
        </Tooltip>
      )
    },
    {
      title: 'Trạng thái',
      dataIndex: 'status',
      key: 'status',
      width: 130,
      render: (value: string) => {
        const cfg = STATUS_CONFIG[value]
        return <Tag color={cfg?.color || 'default'}>{cfg?.label || value}</Tag>
      }
    },
    {
      title: 'Thời gian gửi',
      dataIndex: 'sentAt',
      key: 'sentAt',
      width: 150,
      render: (value?: string | null) => (value ? dayjs(value).format('DD/MM/YYYY HH:mm') : '—')
    },
    {
      title: 'Thao tác',
      key: 'actions',
      width: 140,
      render: (_: unknown, record: IBookingNotificationItem) => (
        <Space>
          <Tooltip title="Xem chi tiết">
            <Button
              type="text"
              icon={<EyeOutlined/>}
              onClick={() => openDetail(record)}
            />
          </Tooltip>
          {record.status !== 'SENT'
            ? (
              <Tooltip title="Gửi lại">
                <Button
                  type="text"
                  icon={<SendOutlined/>}
                  style={{ color: '#1677ff' }}
                  onClick={() => handleResend(record)}
                />
              </Tooltip>
              )
            : null}
        </Space>
      )
    }
  ]

  return (
    <div className="admin-notifications">
      <Card
        title="Lịch sử thông báo đặt phòng"
        extra={
          <Button icon={<ReloadOutlined/>} onClick={() => fetchList()} loading={loading}>
            Làm mới
          </Button>
        }
      >
        <Space wrap style={{ marginBottom: 16 }}>
          <Input
            allowClear
            prefix={<SearchOutlined/>}
            placeholder="Tìm mã đơn, người nhận, nội dung..."
            style={{ width: 280 }}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onPressEnter={() => setPageNumber(1)}
          />
          <Button
            type="primary"
            onClick={() => {
              setPageNumber(1)
              fetchList()
            }}
          >
            Tìm kiếm
          </Button>
          <Select
            allowClear
            placeholder="Loại thông báo"
            style={{ width: 150 }}
            value={type}
            onChange={(v) => {
              setType(v)
              setPageNumber(1)
            }}
            options={[
              { value: 'EMAIL', label: 'Email' },
              { value: 'SMS', label: 'SMS' }
            ]}
          />
          <Select
            allowClear
            placeholder="Trạng thái"
            style={{ width: 160 }}
            value={status}
            onChange={(v) => {
              setStatus(v)
              setPageNumber(1)
            }}
            options={Object.entries(STATUS_CONFIG).map(([value, cfg]) => ({
              value,
              label: cfg.label
            }))}
          />
        </Space>

        <Table
          rowKey="id"
          loading={loading}
          dataSource={items}
          columns={columns}
          pagination={{
            current: pageNumber,
            pageSize,
            total: totalCount,
            showSizeChanger: true,
            showTotal: (total) => `Tổng ${total} thông báo`,
            onChange: (page, size) => {
              setPageNumber(page)
              setPageSize(size)
            }
          }}
        />

        <Modal
          open={detailOpen}
          onCancel={() => setDetailOpen(false)}
          footer={null}
          title={detail ? `Thông báo #${detail.id}` : 'Chi tiết thông báo'}
          width={640}
        >
          {detail
            ? (
              <div style={{ lineHeight: 1.8 }}>
                <p>
                  <Text strong>Mã đặt phòng:</Text> {detail.bookingCode}
                </p>
                <p>
                  <Text strong>Khách hàng:</Text> {detail.customerName || '—'}
                </p>
                <p>
                  <Text strong>Loại:</Text>{' '}
                  {TYPE_CONFIG[detail.type]?.label || detail.type} (
                  {detail.provider || '—'})
                </p>
                <p>
                  <Text strong>Người nhận:</Text> {detail.recipient}
                </p>
                {detail.subject
                  ? (
                    <p>
                      <Text strong>Tiêu đề:</Text> {detail.subject}
                    </p>
                    )
                  : null}
                <p>
                  <Text strong>Nội dung:</Text>
                </p>
                <pre
                  style={{
                    whiteSpace: 'pre-wrap',
                    wordBreak: 'break-word',
                    background: '#fafafa',
                    border: '1px solid #f0f0f0',
                    borderRadius: 8,
                    padding: 12,
                    fontSize: 13,
                    maxHeight: 260,
                    overflow: 'auto'
                  }}
                >
                  {detail.content}
                </pre>
                <p>
                  <Text strong>Trạng thái:</Text>{' '}
                  <Tag color={STATUS_CONFIG[detail.status]?.color || 'default'}>
                    {STATUS_CONFIG[detail.status]?.label || detail.status}
                  </Tag>
                </p>
                {detail.errorMessage
                  ? (
                    <p>
                      <Text strong style={{ color: '#cf1322' }}>
                        Lỗi:
                      </Text>{' '}
                      {detail.errorMessage}
                    </p>
                    )
                  : null}
                {detail.providerMessageId
                  ? (
                    <p>
                      <Text strong>Message ID:</Text> {detail.providerMessageId}
                    </p>
                    )
                  : null}
                <p>
                  <Text strong>Tạo lúc:</Text>{' '}
                  {dayjs(detail.createdAt).format('DD/MM/YYYY HH:mm:ss')}
                </p>
              </div>
              )
            : null}
        </Modal>
      </Card>
    </div>
  )
}

export default NotificationsPage
