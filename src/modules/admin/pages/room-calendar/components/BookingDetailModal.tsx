import { FC, useEffect, useState } from 'react'
import { Button, DatePicker, Modal, Popconfirm, Select, Tag } from 'antd'
import dayjs, { Dayjs } from 'dayjs'
import {
  CalendarOutlined,
  CheckOutlined,
  CloseCircleOutlined,
  EditOutlined,
  FileTextOutlined,
  HomeOutlined,
  PhoneOutlined,
  SaveOutlined,
  TeamOutlined,
  UserOutlined,
  WalletOutlined
} from '@ant-design/icons'
import { notify } from 'src/utils/notify.util'
import { ENotify } from 'src/constants/enum'
import { BookingApi } from '../api/booking.api'
import { IBooking, ICalendarRoom } from '../types/calendar.types'
import { bookingStatusColor, bookingStatusLabel, roomStateLabel } from '../constants/calendar.constants'

interface BookingDetailModalProps {
  open: boolean
  booking: IBooking | null
  onClose: () => void
  onRefresh: () => void
  canEdit: boolean
  canCancel: boolean
  rooms: ICalendarRoom[]
}

const fieldLabelStyle: React.CSSProperties = { fontSize: 11, color: '#aaa', marginBottom: 4 }

/* ─── InfoRow ─── */
const InfoRow: FC<{
  icon: React.ReactNode
  label: string
  value: React.ReactNode
  span?: boolean
}> = ({ icon, label, value, span }) => (
  <div
    style={{
      display: 'flex',
      alignItems: 'flex-start',
      gap: 10,
      padding: '9px 0',
      borderBottom: '1px solid #f4f4f4',
      gridColumn: span ? '1 / -1' : undefined
    }}
  >
    <span
      style={{
        width: 30,
        height: 30,
        borderRadius: 7,
        background: '#f0f5ff',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        color: '#1677ff',
        fontSize: 13
      }}
    >
      {icon}
    </span>
    <div style={{ flex: 1, minWidth: 0, paddingTop: 1 }}>
      <div style={{ fontSize: 11, color: '#aaa', marginBottom: 2 }}>{label}</div>
      <div style={{ fontSize: 13, color: '#222', fontWeight: 500, wordBreak: 'break-word' }}>{value}</div>
    </div>
  </div>
)

/* ─── PaymentBadge ─── */
const PaymentBadge: FC<{ total: number; paid: number | null | undefined }> = ({ total, paid }) => {
  const paidAmt = paid ?? 0
  const remaining = Math.max(0, total - paidAmt)

  let dot: string, badgeColor: string, badgeBg: string, badgeLabel: string
  if (paidAmt >= total && total > 0) {
    dot = '#52c41a'; badgeColor = '#389e0d'; badgeBg = '#f6ffed'; badgeLabel = 'Đã thanh toán'
  } else if (paidAmt > 0) {
    dot = '#fa8c16'; badgeColor = '#d46b08'; badgeBg = '#fff7e6'; badgeLabel = 'Đã cọc'
  } else {
    dot = '#ff4d4f'; badgeColor = '#cf1322'; badgeBg = '#fff1f0'; badgeLabel = 'Chưa thanh toán'
  }

  return (
    <div
      style={{
        border: '1px solid #f0f0f0',
        borderRadius: 10,
        padding: '12px 16px',
        marginBottom: 12,
        background: '#fafafa'
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
        <span style={{ fontSize: 12, fontWeight: 600, color: '#444', display: 'flex', alignItems: 'center', gap: 5 }}>
          <WalletOutlined style={{ color: '#1677ff' }}/>
          Thanh toán
        </span>
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 5,
            fontSize: 12,
            fontWeight: 600,
            color: badgeColor,
            background: badgeBg,
            border: `1px solid ${dot}50`,
            borderRadius: 20,
            padding: '2px 10px'
          }}
        >
          <span style={{ width: 6, height: 6, borderRadius: '50%', background: dot, display: 'inline-block' }}/>
          {badgeLabel}
        </span>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 4 }}>
        {[
          { label: 'Tổng tiền', val: total, color: '#222' },
          { label: 'Đã thanh toán', val: paidAmt, color: '#389e0d' },
          { label: 'Còn lại', val: remaining, color: remaining > 0 ? '#cf1322' : '#389e0d' }
        ].map(({ label, val, color }) => (
          <div key={label}>
            <div style={{ fontSize: 11, color: '#aaa', marginBottom: 3 }}>{label}</div>
            <div style={{ fontSize: 13, fontWeight: 700, color }}>
              {val.toLocaleString('vi-VN')} đ
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

/* ─── Main component ─── */
const BookingDetailModal: FC<BookingDetailModalProps> = ({
  open,
  booking,
  onClose,
  onRefresh,
  canEdit,
  canCancel,
  rooms
}) => {
  const [loading, setLoading] = useState(false)

  // Chỉnh sửa trực tiếp trong popup: ngày lưu trú + phòng
  const [range, setRange] = useState<[Dayjs | null, Dayjs | null]>([null, null])
  const [currentRoomId, setCurrentRoomId] = useState<number | null>(null)
  const [newRoomId, setNewRoomId] = useState<number | null>(null)

  useEffect(() => {
    if (!open || !booking) return
    setRange([
      dayjs(booking.checkInDate).startOf('day'),
      dayjs(booking.checkOutDate).startOf('day')
    ])
    setCurrentRoomId(booking.bookingRooms?.[0]?.roomId ?? null)
    setNewRoomId(null)
  }, [open, booking])

  const executeStatus = async (status: string) => {
    if (!booking) return
    try {
      setLoading(true)
      const res = await BookingApi.setStatus(booking.id, { status })
      if (res.data.status === 200) {
        notify({ type: ENotify.SUCCESS, message: res.data.message || 'Thành công' })
        onRefresh(); onClose()
      } else {
        notify({ type: ENotify.ERROR, message: res.data.message || 'Có lỗi xảy ra' })
      }
    } catch (err: any) {
      notify({ type: ENotify.ERROR, message: err?.response?.data?.message || 'Có lỗi xảy ra' })
    } finally {
      setLoading(false)
    }
  }

  const executeCancel = async () => {
    if (!booking) return
    try {
      setLoading(true)
      const res = await BookingApi.cancel(booking.id)
      if (res.data.status === 200) {
        notify({ type: ENotify.SUCCESS, message: res.data.message || 'Hủy booking thành công' })
        onRefresh(); onClose()
      } else {
        notify({ type: ENotify.ERROR, message: res.data.message || 'Có lỗi xảy ra' })
      }
    } catch (err: any) {
      notify({ type: ENotify.ERROR, message: err?.response?.data?.message || 'Có lỗi xảy ra' })
    } finally {
      setLoading(false)
    }
  }

  const isTerminal = booking?.status === 'CHECKED_OUT' || booking?.status === 'CANCELLED'
  const canEditInline = canEdit && !isTerminal

  const roomOptions = rooms.map((r) => ({
    label: `${r.roomNumber} - ${r.roomTypeName || ''}${r.floor ? ` · T${r.floor}` : ''} [${roomStateLabel(r.roomStatus)}]`,
    value: r.roomId
  }))

  const currentRoomOptions = booking
    ? booking.bookingRooms.map((br) => ({
      label: `Phòng ${br.roomNumber}`,
      value: br.roomId
    }))
    : []

  const disabledDate = (d: Dayjs) => d.isBefore(dayjs().startOf('day'))

  const executeSave = async () => {
    if (!booking) return

    const datesChanged = Boolean(
      range[0] &&
      range[1] &&
      (!range[0].isSame(dayjs(booking.checkInDate), 'day') ||
        !range[1].isSame(dayjs(booking.checkOutDate), 'day'))
    )
    const roomChanged = Boolean(currentRoomId && newRoomId && currentRoomId !== newRoomId)

    if (!datesChanged && !roomChanged) {
      notify({ type: ENotify.WARNING, message: 'Chưa có thay đổi nào để lưu' })
      return
    }
    if (datesChanged && (!range[0] || !range[1] || !range[1].isAfter(range[0]))) {
      notify({ type: ENotify.WARNING, message: 'Ngày trả phòng phải sau ngày nhận phòng' })
      return
    }

    try {
      setLoading(true)
      if (datesChanged && range[0] && range[1]) {
        const res = await BookingApi.reschedule(booking.id, {
          checkInDate: range[0].format('YYYY-MM-DD'),
          checkOutDate: range[1].format('YYYY-MM-DD')
        })
        if (res.data.status !== 200) {
          notify({ type: ENotify.ERROR, message: res.data.message || 'Có lỗi xảy ra' })
          return
        }
      }
      if (roomChanged && currentRoomId && newRoomId) {
        const res = await BookingApi.changeRoom(booking.id, {
          roomId: currentRoomId,
          newRoomId
        })
        if (res.data.status !== 200) {
          notify({ type: ENotify.ERROR, message: res.data.message || 'Có lỗi xảy ra' })
          return
        }
      }
      notify({ type: ENotify.SUCCESS, message: 'Đã cập nhật thông tin đặt phòng' })
      onRefresh()
      onClose()
    } catch (err: any) {
      notify({ type: ENotify.ERROR, message: err?.response?.data?.message || 'Có lỗi xảy ra' })
    } finally {
      setLoading(false)
    }
  }

  const nights = booking
    ? Math.max(
      0,
      (new Date(booking.checkOutDate).setHours(0, 0, 0, 0) -
          new Date(booking.checkInDate).setHours(0, 0, 0, 0)) /
          (1000 * 60 * 60 * 24)
    )
    : 0

  return (
    <Modal
      open={open}
      width={600}
      title={
        booking
          ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, paddingRight: 8 }}>
              <div>
                <div style={{ fontSize: 16, fontWeight: 700, lineHeight: '22px' }}>
                  Thông tin đặt phòng
                </div>
                <div style={{ fontSize: 12, color: '#888', fontWeight: 400, marginTop: 2 }}>
                  <span style={{ fontFamily: 'monospace', letterSpacing: 0.5, color: '#1677ff', fontWeight: 600 }}>
                    {booking.bookingCode}
                  </span>
                  <span style={{ margin: '0 6px', color: '#ddd' }}>·</span>
                  {new Date(booking.checkInDate).toLocaleDateString('vi-VN')}
                  <span style={{ margin: '0 5px' }}>→</span>
                  {new Date(booking.checkOutDate).toLocaleDateString('vi-VN')}
                  <span style={{ margin: '0 6px', color: '#ddd' }}>·</span>
                  {nights} đêm
                </div>
              </div>
              <Tag
                color={bookingStatusColor(booking.status)}
                style={{ marginLeft: 'auto', marginRight: 32, fontWeight: 600, borderRadius: 20 }}
              >
                {bookingStatusLabel(booking.status)}
              </Tag>
            </div>
            )
          : 'Thông tin đặt phòng'
      }
      footer={
        booking
          ? (
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, flexWrap: 'wrap' }}>
              {canEdit && booking.status === 'PENDING' && (
                <Popconfirm title="Xác nhận đơn?" okText="Xác nhận" cancelText="Hủy" onConfirm={() => executeStatus('CONFIRMED')}>
                  <Button type="primary" icon={<CheckOutlined/>} loading={loading}>Xác nhận</Button>
                </Popconfirm>
              )}
              {canEdit && booking.status === 'CONFIRMED' && (
                <Popconfirm title="Nhận phòng cho khách?" okText="Nhận phòng" cancelText="Hủy" onConfirm={() => executeStatus('CHECKED_IN')}>
                  <Button type="primary" icon={<CheckOutlined/>} loading={loading}>Nhận phòng</Button>
                </Popconfirm>
              )}
              {canEdit && booking.status === 'CHECKED_IN' && (
                <Popconfirm title="Xác nhận trả phòng?" okText="Trả phòng" cancelText="Hủy" onConfirm={() => executeStatus('CHECKED_OUT')}>
                  <Button type="primary" icon={<CheckOutlined/>} loading={loading}>Trả phòng</Button>
                </Popconfirm>
              )}
              {canCancel && !isTerminal && (
                <Popconfirm
                  title="Hủy đặt phòng?"
                  description="Hành động này không thể hoàn tác."
                  okText="Hủy booking"
                  okButtonProps={{ danger: true }}
                  cancelText="Không"
                  onConfirm={executeCancel}
                >
                  <Button danger icon={<CloseCircleOutlined/>} loading={loading}>Hủy booking</Button>
                </Popconfirm>
              )}
            </div>
            )
          : null
      }
      onCancel={onClose}
    >
      {booking && (
        <div style={{ padding: '4px 0' }}>
          {/* Payment */}
          <PaymentBadge total={booking.totalPrice || 0} paid={booking.paidAmount}/>

          {/* Detail grid */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 24px' }}>
            <InfoRow icon={<UserOutlined/>} label="Khách hàng" value={booking.customerName || '—'}/>
            <InfoRow icon={<PhoneOutlined/>} label="Liên hệ" value={[booking.customerPhone, booking.customerEmail].filter(Boolean).join(' • ') || '—'}/>
            <InfoRow icon={<TeamOutlined/>} label="Số khách" value={`${booking.adultCount} NL · ${booking.childCount} TE`}/>
            <InfoRow
              icon={<HomeOutlined/>}
              label="Phòng đặt"
              value={
                booking.bookingRooms?.length
                  ? booking.bookingRooms.map((br) => (
                    <Tag key={br.id} color="geekblue" style={{ marginBottom: 2, marginRight: 4 }}>
                      {br.roomNumber} · {(br.unitPrice || 0).toLocaleString('vi-VN')} đ/đêm
                    </Tag>
                  ))
                  : '—'
              }
            />
            <InfoRow
              icon={<FileTextOutlined/>}
              label="Ghi chú"
              value={booking.note || <span style={{ color: '#ccc' }}>—</span>}
              span
            />
          </div>

          {/* Chỉnh sửa trực tiếp ngay trong popup */}
          {canEditInline && (
            <div
              style={{
                marginTop: 16,
                border: '1px solid #d6e4ff',
                background: '#f7faff',
                borderRadius: 10,
                padding: '12px 14px'
              }}
            >
              <div
                style={{
                  fontSize: 12,
                  fontWeight: 700,
                  color: '#1677ff',
                  marginBottom: 10,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6
                }}
              >
                <EditOutlined/> Chỉnh sửa đặt phòng
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <div style={fieldLabelStyle}>Khoảng ngày lưu trú</div>
                  <DatePicker.RangePicker
                    style={{ width: '100%' }}
                    value={range}
                    format="DD/MM/YYYY"
                    allowClear={false}
                    disabledDate={disabledDate}
                    onChange={(val) => {
                      if (val && val[0] && val[1]) setRange([val[0], val[1]])
                    }}
                  />
                </div>
                <div>
                  <div style={fieldLabelStyle}>Phòng</div>
                  <Select
                    showSearch
                    optionFilterProp="label"
                    style={{ width: '100%' }}
                    placeholder="Chọn phòng"
                    options={roomOptions}
                    value={newRoomId ?? currentRoomId ?? undefined}
                    onChange={(val) => setNewRoomId(val)}
                  />
                </div>
              </div>

              {(booking.bookingRooms?.length ?? 0) > 1 && (
                <div style={{ marginTop: 12 }}>
                  <div style={fieldLabelStyle}>Phòng cần đổi</div>
                  <Select
                    style={{ width: '100%' }}
                    options={currentRoomOptions}
                    value={currentRoomId ?? undefined}
                    onChange={(val) => {
                      setCurrentRoomId(val)
                      setNewRoomId(null)
                    }}
                  />
                </div>
              )}

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginTop: 12,
                  gap: 8
                }}
              >
                <span style={{ fontSize: 11, color: '#8c8c8c' }}>
                  <CalendarOutlined style={{ marginRight: 4 }}/> Sửa ngày / phòng rồi bấm Lưu thay đổi
                </span>
                <Button type="primary" icon={<SaveOutlined/>} loading={loading} onClick={executeSave}>
                  Lưu thay đổi
                </Button>
              </div>
            </div>
          )}
        </div>
      )}
    </Modal>
  )
}

export default BookingDetailModal
