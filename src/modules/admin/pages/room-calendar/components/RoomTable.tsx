import { FC, useMemo } from 'react'
import { Table, Tooltip, Space } from 'antd'
import dayjs, { Dayjs } from 'dayjs'
import { IBooking, ICalendarRoom, TCalendarRoomState } from '../types/calendar.types'
import {
  bookingStatusColor,
  bookingStatusLabel,
  roomDotColor,
  roomStateCellColor,
  ROOM_STATE_OPTIONS
} from '../constants/calendar.constants'

interface RoomTableProps {
  rooms: ICalendarRoom[]
  bookings: IBooking[]
  dates: Dayjs[]
  loading: boolean
  onBookingClick: (booking: IBooking) => void
  onRoomDayClick: (room: ICalendarRoom, date: Dayjs) => void
}

const ACTIVE_STATUSES = ['PENDING', 'CONFIRMED', 'CHECKED_IN']

const findBlockingBooking = (roomId: number, date: Dayjs, bookings: IBooking[]) => {
  const d = date.startOf('day')
  return bookings.find(
    (b) =>
      ACTIVE_STATUSES.includes(b.status) &&
      b.bookingRooms.some((br) => br.roomId === roomId) &&
      !dayjs(b.checkInDate).startOf('day').isAfter(d) &&
      dayjs(b.checkOutDate).startOf('day').isAfter(d)
  )
}

const getCellState = (
  room: ICalendarRoom,
  date: Dayjs,
  bookings: IBooking[]
): { state: TCalendarRoomState; booking?: IBooking } => {
  const booking = findBlockingBooking(room.roomId, date, bookings)
  if (booking) {
    return {
      state: booking.status === 'CHECKED_IN' ? 'OCCUPIED' : 'RESERVED',
      booking
    }
  }
  if (room.roomStatus === 'AVAILABLE') return { state: 'AVAILABLE' }
  return { state: room.roomStatus as TCalendarRoomState }
}

const RoomTable: FC<RoomTableProps> = ({
  rooms,
  bookings,
  dates,
  loading,
  onBookingClick,
  onRoomDayClick
}) => {
  const columns = useMemo(() => [
    {
      title: 'Phòng',
      dataIndex: 'roomNumber',
      key: 'roomNumber',
      width: 100,
      render: (_, record: ICalendarRoom) => (
        <Space>
          <span
            style={{
              width: 10,
              height: 10,
              minWidth: 10,
              borderRadius: 3,
              display: 'inline-block',
              background: roomDotColor(record.roomStatus)
            }}
          />
          <strong>{record.roomNumber}</strong>
          {record.roomName && record.roomName !== record.roomNumber && (
            <span style={{ color: '#888', fontWeight: 400 }}>{record.roomName}</span>
          )}
        </Space>
      )
    },
    {
      title: 'Hạng phòng / Tầng',
      dataIndex: 'roomTypeName',
      key: 'roomTypeName',
      width: 160,
      render: (_, record: ICalendarRoom) => (
        <div>
          <div style={{ fontWeight: 600 }}>{record.roomTypeName}</div>
          {record.floor && <div style={{ fontSize: 11, color: '#888' }}>Tầng {record.floor}</div>}
        </div>
      )
    },
    ...dates.map((d, i) => ({
      title: d.format('DD\nMM'),
      key: `date-${d.format('YYYY-MM-DD')}`,
      width: 70,
      align: 'center' as const,
      render: (_, record: ICalendarRoom) => {
        const { state, booking } = getCellState(record, d, bookings)
        const isToday = d.isSame(dayjs(), 'day')
        if (booking) {
          return (
            <Tooltip
              title={
                <div>
                  <div><strong>{booking.customerName}</strong></div>
                  <div>{booking.bookingCode}</div>
                  <div>{bookingStatusLabel(booking.status)}</div>
                  <div>{dayjs(booking.checkInDate).format('DD/MM')} – {dayjs(booking.checkOutDate).format('DD/MM')}</div>
                </div>
              }
            >
              <div
                onClick={() => onBookingClick(booking)}
                style={{
                  width: '100%',
                  height: '100%',
                  minHeight: 44,
                  background: bookingStatusColor(booking.status),
                  borderRadius: 6,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#fff',
                  fontWeight: 600,
                  fontSize: 11,
                  cursor: 'pointer',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.18)'
                }}
              >
                {booking.customerName}
              </div>
            </Tooltip>
          )
        }
        return (
          <div
            onClick={() => onRoomDayClick(record, d)}
            style={{
              width: '100%',
              height: 44,
              borderRadius: 6,
              background: roomStateCellColor(state),
              border: '1px solid rgba(0,0,0,0.04)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              fontSize: 11,
              color: '#666',
              fontWeight: 500
            }}
          >
            {ROOM_STATE_OPTIONS.find(o => o.value === state)?.label || state}
          </div>
        )
      }
    }))
  ], [bookings, dates, onBookingClick, onRoomDayClick])

  const data = useMemo(() => rooms, [rooms])

  return (
    <div style={{ border: '1px solid #e6e8eb', borderRadius: 10, overflow: 'hidden', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
      <Table
        columns={columns}
        dataSource={data}
        rowKey="roomId"
        loading={loading}
        pagination={false}
        scroll={{ x: 1200 }}
        size="small"
        bordered
        sticky={{ offsetHeader: 0 }}
      />
    </div>
  )
}

export default RoomTable