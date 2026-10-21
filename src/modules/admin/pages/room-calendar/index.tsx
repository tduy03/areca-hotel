import { useState } from 'react'
import { Button, DatePicker, Select, Space, Tabs } from 'antd'
import { LeftOutlined, RightOutlined, ReloadOutlined } from '@ant-design/icons'
import dayjs, { Dayjs } from 'dayjs'
import { useSelector } from 'react-redux'
import { getProfile } from 'src/store/selectors'
import { useCalendar, CALENDAR_MAX_DAYS } from './hooks/useCalendar'
import { useRoomTypeOptions } from '../rooms/hooks/useRoomTypeOptions'
import CalendarTimeline from './components/CalendarTimeline'
import RoomTable from './components/RoomTable'
import BookingDetailModal from './components/BookingDetailModal'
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

        {/* Tabs */}
        <Tabs
          defaultActiveKey="diagram"
          items={[
            {
              key: 'diagram',
              label: 'Sơ đồ',
              children: (
                <CalendarTimeline
                  dates={dates}
                  rooms={rooms}
                  bookings={bookings}
                  loading={loading}
                  onBookingClick={handleBookingClick}
                  onRoomDayClick={handleRoomDayClick}
                />
              )
            },
            {
              key: 'table',
              label: 'Bảng',
              children: (
                <RoomTable
                  rooms={rooms}
                  bookings={bookings}
                  dates={dates}
                  loading={loading}
                  onBookingClick={handleBookingClick}
                  onRoomDayClick={handleRoomDayClick}
                />
              )
            }
          ]}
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
    </>
  )
}

export default RoomCalendar
