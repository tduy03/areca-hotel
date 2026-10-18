import { useState } from 'react'
import { Button, DatePicker, Select, Space } from 'antd'
import { LeftOutlined, RightOutlined, ReloadOutlined, PlusOutlined } from '@ant-design/icons'
import dayjs, { Dayjs } from 'dayjs'
import { useSelector } from 'react-redux'
import { getProfile } from 'src/store/selectors'
import { useCalendar, CALENDAR_MAX_DAYS } from './hooks/useCalendar'
import { useRoomTypeOptions } from '../rooms/hooks/useRoomTypeOptions'
import CalendarTimeline from './components/CalendarTimeline'
import BookingDetailModal from './components/BookingDetailModal'
import BookingEditModal from './components/BookingEditModal'
import CreateBookingModal from './components/CreateBookingModal'
import RoomCellModal from './components/RoomCellModal'
import {
  IBooking,
  ICalendarRoom,
  TCalendarRoomState
} from './types/calendar.types'
import { ROOM_STATE_OPTIONS } from './constants/calendar.constants'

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

  const [editingBooking, setEditingBooking] = useState<IBooking | null>(null)
  const [editingMode, setEditingMode] = useState<'reschedule' | 'change-room' | null>(null)

  const [createOpen, setCreateOpen] = useState(false)
  const [createDefaults, setCreateDefaults] = useState<{
    roomId?: number
    checkIn?: Dayjs
    checkOut?: Dayjs
  }>({})

  const [cellModalOpen, setCellModalOpen] = useState(false)
  const [selectedRoom, setSelectedRoom] = useState<ICalendarRoom | null>(null)
  const [selectedRoomDate, setSelectedRoomDate] = useState<Dayjs>(dayjs().startOf('day'))

  const handleOpenBooking = (bookingId: number) => {
    const booking = bookings.find((b) => b.id === bookingId)
    if (!booking) return
    setSelectedBooking(booking)
    setDetailOpen(true)
  }

  const handleBookingClick = (booking: IBooking) => {
    handleOpenBooking(booking.id)
  }

  const handleRoomClick = (room: ICalendarRoom, date: Dayjs) => {
    setSelectedRoom(room)
    setSelectedRoomDate(date)
    setCellModalOpen(true)
  }

  const handleRoomDayClick = (room: ICalendarRoom, date: Dayjs) => {
    // Nếu ngày đó có booking → mở detail trực tiếp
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
      return
    }
    // Không có booking → mở RoomCellModal để tạo mới
    setSelectedRoom(room)
    setSelectedRoomDate(date)
    setCellModalOpen(true)
  }

  const handleCreateForRoom = (roomId: number, checkIn: Dayjs, checkOut: Dayjs) => {
    setCellModalOpen(false)
    setCreateDefaults({ roomId, checkIn, checkOut })
    setCreateOpen(true)
  }

  return (
    <>
      <div className="page-heading">
        <div>
          <h1>Calendar phòng</h1>
          <p>Theo dõi và quản lý tình trạng phòng theo ngày: đang ở, đặt trước, trống hay không khả dụng.</p>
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
          </Space>

          <div style={{ fontSize: 13, fontWeight: 700, color: '#555', padding: '4px 10px', background: '#f0f5ff', borderRadius: 6 }}>
            {displayRange}
          </div>

          <div style={{ marginLeft: 'auto', display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <Select
              allowClear
              showSearch
              optionFilterProp="label"
              placeholder="Loại phòng"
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

            {can('CALENDAR_BOOKING_CREATE') && (
              <Button type="primary" icon={<PlusOutlined/>} onClick={() => setCreateOpen(true)}>
                Tạo booking
              </Button>
            )}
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

        {/* Timeline */}
        <CalendarTimeline
          dates={dates}
          rooms={rooms}
          bookings={bookings}
          loading={loading}
          onBookingClick={handleBookingClick}
          onRoomClick={handleRoomClick}
          onRoomDayClick={handleRoomDayClick}
        />
      </section>

      {/* Modals */}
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
        onReschedule={(b) => {
          setDetailOpen(false)
          setEditingBooking(b)
          setEditingMode('reschedule')
        }}
        onChangeRoom={(b) => {
          setDetailOpen(false)
          setEditingBooking(b)
          setEditingMode('change-room')
        }}
      />

      {editingBooking && editingMode && (
        <BookingEditModal
          open={!!editingBooking && !!editingMode}
          mode={editingMode}
          booking={editingBooking}
          rooms={allRooms}
          onClose={() => {
            setEditingBooking(null)
            setEditingMode(null)
            setCreateDefaults({})
          }}
          onSuccess={refresh}
          onSwitchMode={(m) => setEditingMode(m)}
        />
      )}

      <CreateBookingModal
        open={createOpen}
        onClose={() => {
          setCreateOpen(false)
          setCreateDefaults({})
        }}
        onSuccess={refresh}
        rooms={allRooms}
        defaultValues={createDefaults}
      />

      <RoomCellModal
        open={cellModalOpen}
        room={selectedRoom}
        date={selectedRoomDate}
        bookings={bookings}
        onClose={() => {
          setCellModalOpen(false)
          setSelectedRoom(null)
        }}
        onOpenBooking={handleOpenBooking}
        onCreateBooking={handleCreateForRoom}
      />
    </>
  )
}

export default RoomCalendar
