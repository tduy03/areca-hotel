import { useState } from 'react'
import { Button, DatePicker, Select, Space } from 'antd'
import {
  LeftOutlined,
  PlusOutlined,
  RightOutlined,
  ReloadOutlined
} from '@ant-design/icons'
import dayjs, { Dayjs } from 'dayjs'
import { useSelector } from 'react-redux'
import { getProfile } from 'src/store/selectors'
import { useCalendar, CALENDAR_MAX_DAYS } from './hooks/useCalendar'
import { useRoomTypeOptions } from '../rooms/hooks/useRoomTypeOptions'
import { BookingApi } from './api/booking.api'
import CreateBookingModal from '../bookings/components/CreateBookingModal'
import { notify } from 'src/utils/notify.util'
import { ENotify } from 'src/constants/enum'
import CalendarTimeline from './components/CalendarTimeline'
import BookingDetailModal from './components/BookingDetailModal'
import RecordPaymentModal from './components/RecordPaymentModal'
import {
  IBooking,
  ICalendarRoom,
  TCalendarRoomState
} from './types/calendar.types'
import { ROOM_STATE_OPTIONS, bookingStatusLabel } from './constants/calendar.constants'

const RoomCalendar = () => {
  const profile = useSelector(getProfile)
  const permissions = profile?.permissions || []
  const isSuperAdmin = profile?.roles?.some((role) => role.code === 'SUPER_ADMIN')
  const can = (p: string) => Boolean(isSuperAdmin || permissions.includes(p))

  const {
    loading,
    from,
    to,
    dates,
    rooms,
    allRooms,
    bookings,
    displayRange,
    filters,
    setRoomTypeId,
    setFloor,
    setStatus,
    floors,
    navigate,
    handleRangeChange,
    refresh,
    today
  } = useCalendar()

  const { options: roomTypeOptions } = useRoomTypeOptions()

  const [selectedBooking, setSelectedBooking] = useState<IBooking | null>(null)
  const [detailOpen, setDetailOpen] = useState(false)
  const [createOpen, setCreateOpen] = useState(false)
  const [fullEditBookingId, setFullEditBookingId] = useState<number | null>(null)
  const [paymentBooking, setPaymentBooking] = useState<IBooking | null>(null)

  const handleOpenBooking = (booking: IBooking) => {
    setSelectedBooking(booking)
    setDetailOpen(true)
  }

  const handleBookingClick = (booking: IBooking) => {
    handleOpenBooking(booking)
  }

  const handleRoomDayClick = (room: ICalendarRoom, date: Dayjs) => {
    const d = date.startOf('day')
    const activeBooking = bookings.find(
      (b) =>
        ['PENDING', 'CONFIRMED', 'CHECKED_IN'].includes(b.status) &&
        b.bookingRooms.some((br) => br.roomId === room.roomId) &&
        !dayjs(b.checkInDate).startOf('day').isAfter(d) &&
        dayjs(b.checkOutDate).startOf('day').isAfter(d)
    )
    if (activeBooking) {
      setSelectedBooking(activeBooking)
      setDetailOpen(true)
    }
  }

  const handleMoveRoom = async (booking: IBooking, fromRoomId: number, toRoomId: number) => {
    try {
      const res = await BookingApi.changeRoom(booking.id, { roomId: fromRoomId, newRoomId: toRoomId })
      if (res.data?.status === 200) {
        await refresh()
        setSelectedBooking(res.data.data || null)
      }
    } catch (error: any) {
      notify({
        type: ENotify.ERROR,
        message: error?.response?.data?.message || 'Không thể chuyển phòng'
      })
    }
  }

  /** In bill nhanh: mở cửa sổ in với thông tin tóm tắt đơn */
  const handlePrintBill = (booking: IBooking) => {
    const nights = Math.max(
      1,
      dayjs(booking.checkOutDate).startOf('day').diff(dayjs(booking.checkInDate).startOf('day'), 'day')
    )
    const paid = booking.paidAmount ?? 0
    const printWindow = window.open('', '_blank', 'width=720,height=860')
    if (!printWindow) {
      notify({ type: ENotify.ERROR, message: 'Không thể mở cửa sổ in' })
      return
    }
    printWindow.document.write(`<!DOCTYPE html>
<html lang="vi">
<head>
<meta charset="utf-8"/>
<title>Hóa đơn ${booking.bookingCode}</title>
<style>
  body{font-family:Arial,sans-serif;color:#222;padding:32px;max-width:640px;margin:auto}
  h1{font-size:20px;text-align:center;margin:0 0 4px}
  .sub{text-align:center;color:#666;font-size:13px;margin-bottom:20px}
  table{width:100%;border-collapse:collapse;font-size:14px;margin:12px 0}
  td{padding:7px 4px;border-bottom:1px solid #eee;vertical-align:top}
  td:last-child{text-align:right}
  .total{font-size:16px;font-weight:700}
  .muted{color:#888}
  .footer{margin-top:28px;font-size:12px;color:#888;text-align:center}
</style>
</head>
<body>
  <h1>HÓA ĐƠN ĐẶT PHÒNG</h1>
  <div class="sub">Mã đơn: <strong>${booking.bookingCode}</strong> · ${bookingStatusLabel(booking.status)}</div>
  <table>
    <tr><td>Khách hàng</td><td>${booking.customerName}</td></tr>
    <tr><td>Số điện thoại</td><td>${booking.customerPhone || '—'}</td></tr>
    <tr><td>Nhận phòng</td><td>${dayjs(booking.checkInDate).format('DD/MM/YYYY')}</td></tr>
    <tr><td>Trả phòng</td><td>${dayjs(booking.checkOutDate).format('DD/MM/YYYY')} (${nights} đêm)</td></tr>
    <tr><td>Số khách</td><td>${booking.adultCount} người lớn${booking.childCount ? ` · ${booking.childCount} trẻ em` : ''}</td></tr>
    <tr><td>Tổng tiền</td><td class="total">${Number(booking.totalPrice).toLocaleString('vi-VN')}₫</td></tr>
    <tr><td>Đã thanh toán</td><td>${Number(paid).toLocaleString('vi-VN')}₫</td></tr>
    <tr><td>Còn lại</td><td>${Math.max(0, Number(booking.totalPrice) - paid).toLocaleString('vi-VN')}₫</td></tr>
  </table>
  <div class="footer">In lúc ${dayjs().format('DD/MM/YYYY HH:mm')} · Cảm ơn quý khách!</div>
  <script>window.onload = function(){ window.print(); }</script>
</body>
</html>`)
    printWindow.document.close()
  }

  /** Thao tác nhanh trên khối booking trong calendar */
  const handleQuickAction = async (action: string, booking: IBooking) => {
    if (action === 'view') {
      handleOpenBooking(booking)
      return
    }
    if (action === 'edit') {
      if (!can('CALENDAR_BOOKING_UPDATE')) {
        notify({ type: ENotify.ERROR, message: 'Bạn không có quyền chỉnh sửa đơn' })
        return
      }
      setFullEditBookingId(booking.id)
      return
    }
    if (action === 'print') {
      handlePrintBill(booking)
      return
    }
    if (action === 'payment') {
      if (!can('CALENDAR_BOOKING_UPDATE')) {
        notify({ type: ENotify.ERROR, message: 'Bạn không có quyền ghi nhận thanh toán' })
        return
      }
      setPaymentBooking(booking)
      return
    }

    if (!can('CALENDAR_BOOKING_UPDATE')) {
      notify({ type: ENotify.ERROR, message: 'Bạn không có quyền thực hiện thao tác này' })
      return
    }

    const statusActionMap: Record<string, { status: string; message: string }> = {
      confirm: { status: 'CONFIRMED', message: 'Xác nhận đơn thành công' },
      checkin: { status: 'CHECKED_IN', message: 'Nhận phòng thành công' },
      checkout: { status: 'CHECKED_OUT', message: 'Trả phòng thành công' }
    }

    try {
      if (action === 'cancel') {
        if (!window.confirm(`Hủy đơn ${booking.bookingCode}?`)) return
        const res = await BookingApi.cancel(booking.id)
        if (res.data?.status === 200) {
          notify({ type: ENotify.SUCCESS, message: res.data.message || 'Hủy đơn thành công' })
          await refresh()
          setDetailOpen(false)
          setSelectedBooking(null)
        } else {
          notify({ type: ENotify.ERROR, message: res.data.message || 'Có lỗi xảy ra' })
        }
        return
      }

      const mapped = statusActionMap[action]
      if (!mapped) return
      if (action === 'checkout' && !window.confirm(`Xác nhận trả phòng ${booking.bookingCode}?`)) return
      const res = await BookingApi.setStatus(booking.id, { status: mapped.status })
      if (res.data?.status === 200) {
        notify({ type: ENotify.SUCCESS, message: res.data.message || mapped.message })
        await refresh()
        setDetailOpen(false)
        setSelectedBooking(null)
      } else {
        notify({ type: ENotify.ERROR, message: res.data.message || 'Có lỗi xảy ra' })
      }
    } catch (error: any) {
      notify({
        type: ENotify.ERROR,
        message: error?.response?.data?.message || 'Có lỗi xảy ra'
      })
    }
  }

  return (
    <>
      <div className="page-heading">
        <div>
          <h1>Calendar phòng</h1>
        </div>
      </div>

      <section className="panel" style={{ padding: 16 }}>
        {/* Toolbar */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            marginBottom: 16,
            flexWrap: 'wrap'
          }}
        >
          <Space wrap>
            <Button icon={<LeftOutlined/>} onClick={() => navigate(-1)}/>
            <DatePicker.RangePicker
              value={[from, to]}
              onChange={handleRangeChange}
              format="DD/MM/YYYY"
              allowClear={false}
              disabledDate={(d) => d.isAfter(today.add(CALENDAR_MAX_DAYS, 'day'))}
              style={{ minWidth: 260 }}
            />
            <Button icon={<RightOutlined/>} onClick={() => navigate(1)}/>
            <Button icon={<ReloadOutlined/>} onClick={refresh}>Làm mới</Button>
            {can('CALENDAR_BOOKING_CREATE') && (
              <Button
                type="primary"
                icon={<PlusOutlined/>}
                onClick={() => setCreateOpen(true)}
              >
                Tạo đặt phòng
              </Button>
            )}
          </Space>

          <div style={{ fontSize: 13, fontWeight: 700, color: '#555', padding: '4px 10px', background: '#f0f5ff', borderRadius: 6 }}>
            {displayRange}
          </div>

          <div style={{ marginLeft: 'auto', display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <Select
              allowClear
              showSearch
              optionFilterProp="label"
              placeholder="Hạng phòng"
              style={{ minWidth: 160 }}
              options={roomTypeOptions}
              value={filters.roomTypeId}
              onChange={(val) => setRoomTypeId(val ?? null)}
            />
            <Select
              allowClear
              placeholder="Tầng"
              style={{ minWidth: 100 }}
              options={floors.map((f) => ({ label: `Tầng ${f}`, value: f }))}
              value={filters.floor}
              onChange={(val) => setFloor(val ?? null)}
            />
            <Select
              allowClear
              placeholder="Trạng thái"
              style={{ minWidth: 150 }}
              options={ROOM_STATE_OPTIONS}
              value={filters.status}
              onChange={(val) => setStatus((val as TCalendarRoomState) ?? null)}
            />
          </div>
        </div>

        {/* Legend */}
        <div style={{ display: 'flex', gap: 14, fontSize: 12, color: '#555', marginBottom: 12, flexWrap: 'wrap' }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <span style={{ width: 12, height: 12, background: '#52c41a', borderRadius: 3, display: 'inline-block' }}/> Có sẵn
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <span style={{ width: 12, height: 12, background: '#fa8c16', borderRadius: 3, display: 'inline-block' }}/> Đã đặt trước
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <span style={{ width: 12, height: 12, background: '#1677ff', borderRadius: 3, display: 'inline-block' }}/> Đang ở
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <span style={{ width: 12, height: 12, background: '#e6f4ff', borderRadius: 3, display: 'inline-block' }}/> Dọn dẹp
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <span style={{ width: 12, height: 12, background: '#f9f0ff', borderRadius: 3, display: 'inline-block' }}/> Bảo trì
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <span style={{ width: 12, height: 12, background: '#fafafa', border: '1px solid #d9d9d9', borderRadius: 3, display: 'inline-block' }}/> Ngừng phục vụ
          </span>
        </div>

        <CalendarTimeline
          dates={dates}
          rooms={rooms}
          bookings={bookings}
          loading={loading}
          onBookingClick={handleBookingClick}
          onRoomDayClick={handleRoomDayClick}
          onMoveRoom={handleMoveRoom}
          onQuickAction={handleQuickAction}
        />

      </section>

      {/* Modal xem & sửa thông tin đặt phòng */}
      <BookingDetailModal
        open={detailOpen}
        booking={selectedBooking}
        onClose={() => {
          setDetailOpen(false)
          setSelectedBooking(null)
        }}
        onRefresh={refresh}
        canEdit={can('CALENDAR_BOOKING_UPDATE')}
        canCancel={can('CALENDAR_BOOKING_CANCEL')}
        rooms={allRooms}
      />

      {/* Tạo đặt phòng ngay từ calendar */}
      <CreateBookingModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onSuccess={() => {
          setCreateOpen(false)
          refresh()
        }}
      />

      {/* Chỉnh sửa đầy đủ đơn đặt phòng */}
      <CreateBookingModal
        open={fullEditBookingId !== null}
        bookingId={fullEditBookingId}
        onClose={() => setFullEditBookingId(null)}
        onSuccess={() => {
          setFullEditBookingId(null)
          refresh()
        }}
      />

      {/* Ghi nhận thanh toán tại quầy */}
      <RecordPaymentModal
        open={paymentBooking !== null}
        booking={paymentBooking}
        onClose={() => setPaymentBooking(null)}
        onSuccess={() => {
          setPaymentBooking(null)
          refresh()
        }}
      />
    </>
  )
}

export default RoomCalendar
