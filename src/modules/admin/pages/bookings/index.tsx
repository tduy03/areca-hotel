import { FC, useEffect, useState, useCallback } from 'react'
import {
  Table,
  Button,
  Tabs,
  Input,
  Select,
  DatePicker,
  Space,
  Tag,
  Tooltip,
  Card,
  Badge,
  Row,
  Col
} from 'antd'
import {
  PlusOutlined,
  SearchOutlined,
  ReloadOutlined,
  CheckCircleOutlined,
  EyeOutlined,
  LoginOutlined,
  LogoutOutlined,
  CloseCircleOutlined,
  DollarOutlined,
  HomeOutlined,
  ClockCircleOutlined,
  FileDoneOutlined,
  AppstoreOutlined
} from '@ant-design/icons'
import dayjs, { Dayjs } from 'dayjs'
import { notify } from 'src/utils/notify.util'
import { ENotify } from 'src/constants/enum'
import { BookingApi } from './api/booking.api'
import { RoomTypeApi } from '../room-types/api/room-type.api'
import { IBookingItem, TBookingTab } from './types/booking.types'
import { IRoomTypeSummary } from '../room-types/types/room-type.types'
import CreateBookingModal from './components/CreateBookingModal'
import BookingConfirmModal from './components/BookingConfirmModal'
import BookingDetailModal from './components/BookingDetailModal'
import BookingActionModal, { TBookingActionType } from './components/BookingActionModal'
import { bookingStatusLabel } from '../room-calendar/constants/calendar.constants'

const TAB_CONFIG: { key: TBookingTab; label: string; icon: React.ReactNode }[] = [
  { key: 'ALL', label: 'Tất cả các đơn', icon: <AppstoreOutlined/> },
  { key: 'DEPOSITED', label: 'Đơn khách đã cọc', icon: <DollarOutlined/> },
  { key: 'IN_HOUSE', label: 'Đơn đang lưu trú', icon: <HomeOutlined/> },
  { key: 'PENDING', label: 'Đơn đang xử lý', icon: <ClockCircleOutlined/> },
  { key: 'CONFIRMED', label: 'Đơn xác nhận', icon: <CheckCircleOutlined/> },
  { key: 'COMPLETED', label: 'Đơn hoàn thành', icon: <FileDoneOutlined/> }
]

const BookingsPage: FC = () => {
  const [activeTab, setActiveTab] = useState<TBookingTab>('ALL')
  const [items, setItems] = useState<IBookingItem[]>([])
  const [loading, setLoading] = useState(false)
  const [pageNumber, setPageNumber] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [totalCount, setTotalCount] = useState(0)

  // Filters
  const [search, setSearch] = useState('')
  const [selectedRoomTypeId, setSelectedRoomTypeId] = useState<number | undefined>(undefined)
  const [dateRange, setDateRange] = useState<[Dayjs | null, Dayjs | null]>([null, null])

  // Options
  const [roomTypes, setRoomTypes] = useState<IRoomTypeSummary[]>([])

  // Modals
  const [createModalOpen, setCreateModalOpen] = useState(false)
  const [detailModalOpen, setDetailModalOpen] = useState(false)
  const [confirmModalOpen, setConfirmModalOpen] = useState(false)
  const [actionModalOpen, setActionModalOpen] = useState(false)
  const [pendingAction, setPendingAction] = useState<TBookingActionType | null>(null)
  const [selectedBooking, setSelectedBooking] = useState<IBookingItem | null>(null)

  // Load room types
  useEffect(() => {
    RoomTypeApi.getOptions()
      .then((res) => {
        setRoomTypes((res.data?.data || []).filter((rt) => rt.status === 'ACTIVE'))
      })
      .catch(() => {})
  }, [])

  // Fetch bookings
  const fetchBookings = useCallback(async () => {
    try {
      setLoading(true)
      const res = await BookingApi.getList({
        tab: activeTab === 'ALL' ? undefined : activeTab,
        search: search.trim() || undefined,
        roomTypeId: selectedRoomTypeId,
        checkInDateFrom: dateRange[0] ? dateRange[0].format('YYYY-MM-DD') : undefined,
        checkInDateTo: dateRange[1] ? dateRange[1].format('YYYY-MM-DD') : undefined,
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
        message: err?.response?.data?.message || 'Lỗi khi tải danh sách booking'
      })
    } finally {
      setLoading(false)
    }
  }, [activeTab, search, selectedRoomTypeId, dateRange, pageNumber, pageSize])

  useEffect(() => {
    fetchBookings()
  }, [fetchBookings])

  const formatVND = (val?: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(val || 0)
  }

  const channelTag = (channel?: string | null) => {
    switch (channel) {
      case 'AGODA':
        return <Tag color="geekblue">Agoda</Tag>
      case 'BOOKING_COM':
        return <Tag color="blue">Booking.com</Tag>
      case 'TRAVELOKA':
        return <Tag color="cyan">Traveloka</Tag>
      case 'FACEBOOK':
        return <Tag color="indigo">Facebook</Tag>
      case 'DIRECT':
      default:
        return <Tag color="default">Trực tiếp</Tag>
    }
  }

  const statusBadge = (status: string) => {
    switch (status) {
      case 'PENDING':
        return <Badge status="warning" text="Đơn xử lý"/>
      case 'CONFIRMED':
        return <Badge status="success" text="Đơn xác nhận"/>
      case 'CHECKED_IN':
        return <Badge status="processing" text="Đang lưu trú"/>
      case 'CHECKED_OUT':
      case 'COMPLETED':
        return <Badge status="default" text="Hoàn thành"/>
      case 'CANCELLED':
        return <Badge status="error" text="Đã hủy"/>
      default:
        return <Badge text={bookingStatusLabel(status)}/>
    }
  }

  // Mở popup xác nhận riêng cho thao tác thay đổi trạng thái (Nhận phòng / Trả phòng / Hủy đơn)
  const openActionModal = (booking: IBookingItem, action: TBookingActionType) => {
    setSelectedBooking(booking)
    setPendingAction(action)
    setActionModalOpen(true)
  }

  const columns = [
    {
      title: 'Mã Booking',
      dataIndex: 'bookingCode',
      key: 'bookingCode',
      width: 140,
      render: (code: string, record: IBookingItem) => (
        <Button
          type="link"
          style={{ fontWeight: 600, padding: 0 }}
          onClick={() => {
            setSelectedBooking(record)
            setDetailModalOpen(true)
          }}
        >
          {code}
        </Button>
      )
    },
    {
      title: 'Khách hàng',
      key: 'customer',
      width: 180,
      render: (_: any, record: IBookingItem) => (
        <div>
          <div style={{ fontWeight: 600, color: '#0f291e' }}>{record.customerName}</div>
          {record.customerPhone && (
            <div style={{ fontSize: 12, color: '#595959' }}>{record.customerPhone}</div>
          )}
          {record.customerEmail && (
            <div style={{ fontSize: 11, color: '#8c8c8c' }}>{record.customerEmail}</div>
          )}
        </div>
      )
    },
    {
      title: 'Kênh',
      dataIndex: 'channel',
      key: 'channel',
      width: 110,
      render: (channel: string) => channelTag(channel)
    },
    {
      title: 'Hạng & SL',
      key: 'roomType',
      width: 150,
      render: (_: any, record: IBookingItem) => (
        <div>
          <div>
            <Tag color="blue">{record.roomTypeName || 'Chưa chọn'}</Tag>
          </div>
          <div style={{ fontSize: 12, color: '#595959', marginTop: 2 }}>
            SL: <strong>{record.roomCount}</strong> phòng
          </div>
        </div>
      )
    },
    {
      title: 'Xếp phòng',
      key: 'assignedRooms',
      width: 160,
      render: (_: any, record: IBookingItem) => {
        if (record.isRoomAssigned && record.bookingRooms && record.bookingRooms.length > 0) {
          return (
            <Space wrap size={[2, 4]}>
              {record.bookingRooms.map((br) => (
                <Tag color="geekblue" key={br.id}>
                  P{br.roomNumber || br.roomId}
                </Tag>
              ))}
            </Space>
          )
        }
        return <Tag color="warning">Chưa xếp phòng</Tag>
      }
    },
    {
      title: 'Nhận - Trả',
      key: 'dates',
      width: 160,
      render: (_: any, record: IBookingItem) => {
        const inDate = dayjs(record.checkInDate)
        const outDate = dayjs(record.checkOutDate)
        const nights = outDate.diff(inDate, 'day')
        return (
          <div style={{ fontSize: 13 }}>
            <div>{inDate.format('DD/MM/YYYY')} &rarr; {outDate.format('DD/MM/YYYY')}</div>
            <div style={{ fontSize: 11, color: '#8c8c8c' }}>({nights > 0 ? nights : 1} đêm)</div>
          </div>
        )
      }
    },
    {
      title: 'Khách',
      key: 'guests',
      width: 100,
      render: (_: any, record: IBookingItem) => (
        <span style={{ fontSize: 12 }}>
          {record.adultCount}L
          {record.childCount > 0 && ` - ${record.childCount}T`}
          {record.babyCount > 0 && ` - ${record.babyCount}B`}
        </span>
      )
    },
    {
      title: 'Tiền & Thanh toán',
      key: 'finance',
      width: 170,
      render: (_: any, record: IBookingItem) => (
        <div style={{ fontSize: 12 }}>
          <div>
            Cần thu: <strong style={{ color: '#cf1322' }}>{formatVND(record.payableAmount)}</strong>
          </div>
          {record.deposit > 0 && (
            <div style={{ color: '#389e0d' }}>
              Đã thanh toán: {formatVND(record.deposit)}
            </div>
          )}
          {record.remainingAmount > 0 && (
            <div style={{ color: '#d46b08', fontSize: 11 }}>
              Còn lại: {formatVND(record.remainingAmount)}
            </div>
          )}
        </div>
      )
    },
    {
      title: 'Trạng thái',
      dataIndex: 'status',
      key: 'status',
      width: 130,
      render: (status: string) => statusBadge(status)
    },
    {
      title: 'Thao tác',
      key: 'actions',
      width: 150,
      fixed: 'right' as const,
      render: (_: any, record: IBookingItem) => {
        // CRITICAL LOGIC:
        // Có tích "Xếp phòng" -> Booking = Đơn xác nhận -> ẨN icon "Tích xác nhận thành công"
        // Không tích "Xếp phòng" -> HIỆN icon "Tích xác nhận thành công" khi chưa xác nhận (status == PENDING)
        const showConfirmIcon = record.status === 'PENDING'

        return (
          <Space size={6}>
            {/* 1. Icon Tích xác nhận thành công (chỉ hiện khi Đơn xử lý / PENDING) */}
            {showConfirmIcon && (
              <Tooltip title="Tích xác nhận thành công (Xếp phòng & Xác nhận đơn)">
                <Button
                  type="primary"
                  shape="circle"
                  size="small"
                  icon={<CheckCircleOutlined/>}
                  style={{ backgroundColor: '#52c41a', borderColor: '#52c41a' }}
                  onClick={() => {
                    setSelectedBooking(record)
                    setConfirmModalOpen(true)
                  }}
                />
              </Tooltip>
            )}

            {/* 2. Nhận phòng nhanh (khi CONFIRMED) */}
            {record.status === 'CONFIRMED' && (
              <Tooltip title="Nhận phòng (Check-in)">
                <Button
                  type="default"
                  shape="circle"
                  size="small"
                  icon={<LoginOutlined style={{ color: '#1677ff' }}/>}
                  onClick={() => openActionModal(record, 'CHECK_IN')}
                />
              </Tooltip>
            )}

            {/* 3. Trả phòng nhanh (khi CHECKED_IN) */}
            {record.status === 'CHECKED_IN' && (
              <Tooltip title="Trả phòng (Check-out)">
                <Button
                  type="default"
                  shape="circle"
                  size="small"
                  icon={<LogoutOutlined style={{ color: '#722ed1' }}/>}
                  onClick={() => openActionModal(record, 'CHECK_OUT')}
                />
              </Tooltip>
            )}

            {/* 4. Xem chi tiết */}
            <Tooltip title="Xem chi tiết đơn">
              <Button
                shape="circle"
                size="small"
                icon={<EyeOutlined/>}
                onClick={() => {
                  setSelectedBooking(record)
                  setDetailModalOpen(true)
                }}
              />
            </Tooltip>

            {/* 5. Hủy đơn */}
            {record.status !== 'CANCELLED' && record.status !== 'CHECKED_OUT' && (
              <Tooltip title="Hủy đơn">
                <Button
                  danger
                  shape="circle"
                  size="small"
                  icon={<CloseCircleOutlined/>}
                  onClick={() => openActionModal(record, 'CANCEL')}
                />
              </Tooltip>
            )}
          </Space>
        )
      }
    }
  ]

  return (
    <div style={{ padding: '0 4px' }}>
      {/* Header Bar */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 16
        }}
      >
        <div>
          <h2 style={{ margin: 0, color: '#0f291e', fontSize: 20, fontWeight: 700 }}>
            Quản lý đặt phòng
          </h2>
        </div>
        <Space>
          <Button icon={<ReloadOutlined/>} onClick={fetchBookings}>
            Làm mới
          </Button>
          <Button
            type="primary"
            icon={<PlusOutlined/>}
            onClick={() => setCreateModalOpen(true)}
            style={{ backgroundColor: '#1677ff' }}
          >
            Tạo Booking
          </Button>
        </Space>
      </div>

      <Card size="small" style={{ marginBottom: 16 }}>
        {/* Tabs */}
        <Tabs
          activeKey={activeTab}
          onChange={(key) => {
            setActiveTab(key as TBookingTab)
            setPageNumber(1)
          }}
          items={TAB_CONFIG.map((t) => ({
            key: t.key,
            label: (
              <Space>
                {t.icon}
                <span>{t.label}</span>
              </Space>
            )
          }))}
        />

        {/* Filter Row */}
        <Row gutter={[12, 12]} style={{ marginTop: 8 }}>
          <Col xs={24} sm={8} md={6}>
            <Input
              placeholder="Tìm mã booking, tên khách, SĐT..."
              prefix={<SearchOutlined style={{ color: '#bfbfbf' }}/>}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onPressEnter={() => {
                setPageNumber(1)
                fetchBookings()
              }}
              allowClear
            />
          </Col>
          <Col xs={24} sm={8} md={6}>
            <Select
              placeholder="Lọc theo hạng phòng"
              style={{ width: '100%' }}
              allowClear
              value={selectedRoomTypeId}
              onChange={(val) => {
                setSelectedRoomTypeId(val)
                setPageNumber(1)
              }}
              options={roomTypes.map((rt) => ({
                label: rt.name,
                value: rt.id
              }))}
            />
          </Col>
          <Col xs={24} sm={8} md={8}>
            <DatePicker.RangePicker
              style={{ width: '100%' }}
              placeholder={['Từ ngày', 'Đến ngày']}
              format="DD/MM/YYYY"
              value={dateRange}
              onChange={(dates) => {
                setDateRange(dates as [Dayjs | null, Dayjs | null])
                setPageNumber(1)
              }}
            />
          </Col>
        </Row>
      </Card>

      {/* Bookings Table */}
      <Card size="small">
        <Table
          rowKey="id"
          columns={columns}
          dataSource={items}
          loading={loading}
          pagination={{
            current: pageNumber,
            pageSize,
            total: totalCount,
            showSizeChanger: true,
            pageSizeOptions: ['10', '20', '50'],
            showTotal: (total, range) => `${range[0]}-${range[1]} / ${total} đơn đặt phòng`,
            onChange: (p, ps) => {
              setPageNumber(p)
              setPageSize(ps)
            }
          }}
          scroll={{ x: 1350 }}
        />
      </Card>

      {/* Modals */}
      <CreateBookingModal
        open={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        onSuccess={() => {
          setPageNumber(1)
          fetchBookings()
        }}
      />

      <BookingDetailModal
        open={detailModalOpen}
        booking={selectedBooking}
        onClose={() => {
          setDetailModalOpen(false)
          setSelectedBooking(null)
        }}
        onOpenConfirm={(booking) => {
          setSelectedBooking(booking)
          setConfirmModalOpen(true)
        }}
        onOpenAction={(booking, action) => openActionModal(booking, action)}
        onOpenPayment={(booking) => {
          setSelectedBooking(booking)
        }}
      />

      <BookingConfirmModal
        open={confirmModalOpen}
        booking={selectedBooking}
        onClose={() => {
          setConfirmModalOpen(false)
          setSelectedBooking(null)
        }}
        onSuccess={fetchBookings}
      />

      <BookingActionModal
        open={actionModalOpen}
        booking={selectedBooking}
        action={pendingAction}
        onClose={() => {
          setActionModalOpen(false)
          setPendingAction(null)
          setSelectedBooking(null)
        }}
        onSuccess={fetchBookings}
      />
    </div>
  )
}

export default BookingsPage
