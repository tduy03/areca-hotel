import { FC, useLayoutEffect, useRef, useState } from 'react'
import { Dropdown, MenuProps, Tooltip } from 'antd'
import dayjs, { Dayjs } from 'dayjs'
import {
  CheckOutlined,
  CloseCircleOutlined,
  EditOutlined,
  EyeOutlined,
  LoginOutlined,
  LogoutOutlined,
  MoreOutlined,
  PayCircleOutlined,
  PrinterOutlined
} from '@ant-design/icons'
import { IBooking, ICalendarRoom, TCalendarRoomState } from '../types/calendar.types'
import {
  ROOM_LEFT_COLUMN_WIDTH,
  TIMELINE_HEADER_HEIGHT,
  TIMELINE_ROW_HEIGHT,
  bookingStatusColor,
  bookingStatusLabel,
  roomDotColor,
  roomStateCellColor
} from '../constants/calendar.constants'

interface BookingBlock {
  booking: IBooking
  left: number
  width: number
  checkIn: Dayjs
  checkOut: Dayjs
}

interface CalendarTimelineProps {
  dates: Dayjs[]
  rooms: ICalendarRoom[]
  bookings: IBooking[]
  loading: boolean
  onBookingClick: (booking: IBooking) => void
  onRoomDayClick: (room: ICalendarRoom, date: Dayjs) => void
  onMoveRoom: (booking: IBooking, fromRoomId: number, toRoomId: number) => void
  onQuickAction: (action: string, booking: IBooking) => void
}

const ACTIVE_STATUSES = ['PENDING', 'CONFIRMED', 'CHECKED_IN']
const TERMINAL_STATUSES = ['CHECKED_OUT', 'CANCELLED']

/** Menu thao tác nhanh trên từng khối booking */
const buildQuickActions = (b: IBooking): MenuProps['items'] => {
  const items: MenuProps['items'] = [
    { key: 'view', label: 'Xem / Sửa chi tiết', icon: <EyeOutlined/> },
    { key: 'edit', label: 'Chỉnh sửa đầy đủ', icon: <EditOutlined/> }
  ]
  if (b.status === 'PENDING') {
    items.push({ key: 'confirm', label: 'Xác nhận đơn', icon: <CheckOutlined/> })
  }
  if (b.status === 'CONFIRMED') {
    items.push({ key: 'checkin', label: 'Nhận phòng', icon: <LoginOutlined/> })
  }
  if (b.status === 'CHECKED_IN') {
    items.push({ key: 'checkout', label: 'Trả phòng', icon: <LogoutOutlined/> })
  }
  items.push({ key: 'print', label: 'In bill', icon: <PrinterOutlined/> })
  if (!TERMINAL_STATUSES.includes(b.status)) {
    items.push({ key: 'payment', label: 'Thanh toán', icon: <PayCircleOutlined/> })
    items.push({ type: 'divider' })
    items.push({ key: 'cancel', label: 'Hủy đơn', danger: true, icon: <CloseCircleOutlined/> })
  }
  return items
}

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

const weekdayLabel = (d: Dayjs) => {
  const labels = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7']
  return labels[d.day()]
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

const CalendarTimeline: FC<CalendarTimelineProps> = ({
  dates,
  rooms,
  bookings,
  loading,
  onBookingClick,
  onRoomDayClick,
  onMoveRoom,
  onQuickAction
}) => {
  const containerRef = useRef<HTMLDivElement>(null)
  const [dayWidth, setDayWidth] = useState(120)
  const [hoveredRoomId, setHoveredRoomId] = useState<number | null>(null)

  useLayoutEffect(() => {
    const el = containerRef.current
    if (!el) return
    const calc = () => {
      const w = el.clientWidth - ROOM_LEFT_COLUMN_WIDTH - 2
      setDayWidth(Math.max(34, Math.min(180, Math.floor(w / Math.max(dates.length, 1)))))
    }
    calc()
    const ro = new ResizeObserver(calc)
    ro.observe(el)
    return () => ro.disconnect()
  }, [dates.length])

  const totalWidth = dates.length * dayWidth
  const today = dayjs().startOf('day')
  const todayIndex = dates.findIndex((d) => d.isSame(today, 'day'))

  const buildBlocksForRoom = (room: ICalendarRoom): BookingBlock[] => {
    const rangeStart = dates[0]?.startOf('day')
    const rangeEnd = dates[dates.length - 1]?.add(1, 'day').startOf('day')
    if (!rangeStart || !rangeEnd) return []

    return bookings
      .filter((b) => b.bookingRooms.some((br) => br.roomId === room.roomId))
      .map((b) => {
        const checkIn = dayjs(b.checkInDate).startOf('day')
        const checkOut = dayjs(b.checkOutDate).startOf('day')
        const start = checkIn.isBefore(rangeStart) ? rangeStart : checkIn
        const end = checkOut.isAfter(rangeEnd) ? rangeEnd : checkOut
        if (!end.isAfter(start)) return null
        return {
          booking: b,
          left: start.diff(rangeStart, 'day') * dayWidth,
          width: end.diff(start, 'day') * dayWidth,
          checkIn,
          checkOut
        }
      })
      .filter((b): b is BookingBlock => b !== null)
  }

  return (
    <div
      ref={containerRef}
      style={{
        border: '1px solid #e6e8eb',
        borderRadius: 10,
        boxShadow: '0 1px 4px rgba(0, 0, 0, 0.06)',
        overflow: 'auto',
        maxHeight: 600,
        position: 'relative'
      }}
    >
      <div style={{ width: ROOM_LEFT_COLUMN_WIDTH + totalWidth, position: 'relative' }}>
        {/* Header */}
        <div
          style={{
            display: 'flex',
            position: 'sticky',
            top: 0,
            zIndex: 30,
            background: '#f7f8fa',
            height: TIMELINE_HEADER_HEIGHT,
            borderBottom: '1px solid #e8e8e8',
            borderRadius: '10px 10px 0 0'
          }}
        >
          <div
            style={{
              width: ROOM_LEFT_COLUMN_WIDTH,
              minWidth: ROOM_LEFT_COLUMN_WIDTH,
              position: 'sticky',
              left: 0,
              zIndex: 31,
              background: '#f7f8fa',
              borderRight: '1px solid #e8e8e8',
              display: 'flex',
              alignItems: 'center',
              padding: '0 16px',
              fontWeight: 700,
              fontSize: 13,
              color: '#333'
            }}
          >
            Phòng
          </div>
          {dates.map((d, i) => {
            const isToday = d.isSame(today, 'day')
            return (
              <div
                key={d.format('YYYY-MM-DD')}
                style={{
                  width: dayWidth,
                  minWidth: dayWidth,
                  position: 'relative',
                  textAlign: 'center',
                  fontSize: 11,
                  lineHeight: '16px',
                  paddingTop: 7,
                  borderLeft: i === 0 ? 'none' : '1px solid #f0f0f0',
                  background: isToday ? '#e6f4ff' : 'transparent',
                  fontWeight: isToday ? 700 : 400
                }}
              >
                <div
                  style={{
                    color: isToday ? '#1677ff' : '#5c6370',
                    fontWeight: isToday ? 700 : 600
                  }}
                >
                  {weekdayLabel(d)} {d.format('DD')}
                </div>
                <div
                  style={{
                    display: 'inline-block',
                    marginTop: 2,
                    padding: '0 7px',
                    borderRadius: 8,
                    fontSize: 10,
                    color: isToday ? '#fff' : '#a0a6b0',
                    background: isToday ? '#1677ff' : 'transparent'
                  }}
                >
                  {d.format('MM/YYYY')}
                </div>
              </div>
            )
          })}
        </div>

        {/* Rows */}
        {rooms.map((room) => {
          const hovered = hoveredRoomId === room.roomId
          return (
            <div
              key={room.roomId}
              style={{ display: 'flex' }}
              onDragOver={(event) => {
                event.preventDefault()
                event.dataTransfer.dropEffect = 'move'
                setHoveredRoomId(room.roomId)
              }}
              onDrop={(event) => {
                event.preventDefault()
                const bookingId = Number(event.dataTransfer.getData('application/x-booking-id'))
                const fromRoomId = Number(event.dataTransfer.getData('application/x-room-id'))
                const booking = bookings.find((item) => item.id === bookingId)
                if (booking && fromRoomId && fromRoomId !== room.roomId) {
                  onMoveRoom(booking, fromRoomId, room.roomId)
                }
                setHoveredRoomId(null)
              }}
              onMouseEnter={() => setHoveredRoomId(room.roomId)}
              onMouseLeave={() => setHoveredRoomId(null)}
            >
              {/* Room column */}
              <div
                style={{
                  width: ROOM_LEFT_COLUMN_WIDTH,
                  minWidth: ROOM_LEFT_COLUMN_WIDTH,
                  height: TIMELINE_ROW_HEIGHT,
                  position: 'sticky',
                  left: 0,
                  zIndex: 10,
                  background: hovered ? '#f2f7ff' : '#fff',
                  borderRight: '1px solid #eee',
                  borderBottom: '1px solid #f0f0f0',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 9,
                  padding: '0 14px',
                  cursor: 'pointer',
                  boxSizing: 'border-box',
                  transition: 'background 0.15s'
                }}
              >
                <span
                  style={{
                    width: 10,
                    height: 10,
                    minWidth: 10,
                    borderRadius: 3,
                    display: 'inline-block',
                    background: roomDotColor(room.roomStatus),
                    boxShadow: '0 1px 2px rgba(0,0,0,0.25)'
                  }}
                />
                <div style={{ overflow: 'hidden', flex: 1 }}>
                  <div style={{ fontWeight: 700, fontSize: 13, lineHeight: '17px', whiteSpace: 'nowrap' }}>
                    {room.roomNumber}
                    {room.roomName && room.roomName !== room.roomNumber ? ` · ${room.roomName}` : ''}
                  </div>
                  <div style={{ fontSize: 11, color: '#8c8c8c', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {room.roomTypeName}
                    {room.floor ? ` · T${room.floor}` : ''}
                  </div>
                </div>
                <span style={{ fontSize: 14, color: '#c0c4cc' }}>›</span>
              </div>

              {/* Timeline track */}
              <div
                style={{
                  position: 'relative',
                  width: totalWidth,
                  height: TIMELINE_ROW_HEIGHT,
                  borderBottom: '1px solid #f0f0f0',
                  boxSizing: 'border-box'
                }}
              >
                {/* Base cells */}
                {dates.map((d) => {
                  const i = dates.indexOf(d)
                  const { state } = getCellState(room, d, bookings)
                  const isToday = d.isSame(today, 'day')
                  return (
                    <div
                      key={d.format('YYYY-MM-DD')}
                      onClick={() => onRoomDayClick(room, d)}
                      style={{
                        position: 'absolute',
                        left: i * dayWidth,
                        top: 0,
                        width: dayWidth,
                        height: '100%',
                        background: isToday
                          ? 'linear-gradient(rgba(22,119,255,0.12), rgba(22,119,255,0.12))'
                          : 'transparent',
                        boxSizing: 'border-box',
                        cursor: 'pointer',
                        borderLeft: '1px solid #f5f5f5'
                      }}
                    >
                      <div
                        style={{
                          position: 'absolute',
                          inset: '3px 2px',
                          borderRadius: 4,
                          background: roomStateCellColor(state),
                          border: hovered ? '1px solid rgba(22,119,255,0.35)' : '1px solid rgba(0,0,0,0.04)',
                          transition: 'border-color 0.15s'
                        }}
                      />
                    </div>
                  )
                })}

                {/* Today marker */}
                {todayIndex >= 0 && (
                  <div
                    style={{
                      position: 'absolute',
                      left: todayIndex * dayWidth + dayWidth - 1,
                      top: 0,
                      bottom: 0,
                      width: 2,
                      background: '#1677ff',
                      zIndex: 5
                    }}
                  />
                )}

                {/* Booking blocks */}
                {buildBlocksForRoom(room).map((block) => {
                  const b = block.booking
                  const cancelled = b.status === 'CANCELLED'
                  const color = bookingStatusColor(b.status)
                  const nights = block.checkOut.diff(block.checkIn, 'day')
                  const showDetail = block.width >= 84
                  return (
                    <Tooltip
                      key={`${b.id}-${room.roomId}`}
                      title={`${b.customerName} · ${b.bookingCode}\n${bookingStatusLabel(b.status)}\n${block.checkIn.format('DD/MM')} – ${block.checkOut.format('DD/MM')}`}
                    >
                      <div
                        draggable={!cancelled}
                        onDragStart={(event) => {
                          event.dataTransfer.effectAllowed = 'move'
                          event.dataTransfer.setData('application/x-booking-id', String(b.id))
                          event.dataTransfer.setData('application/x-room-id', String(room.roomId))
                        }}
                        onDragEnd={() => setHoveredRoomId(null)}
                        onClick={() => onBookingClick(b)}
                        title=""
                        style={{
                          position: 'absolute',
                          left: block.left,
                          top: 4,
                          height: TIMELINE_ROW_HEIGHT - 10,
                          width: Math.max(block.width - 2, 4),
                          background: cancelled
                            ? 'repeating-linear-gradient(45deg,#f0f0f0,#f0f0f0 4px,#e6e6e6 4px,#e6e6e6 8px)'
                            : color,
                          border: `1px solid ${cancelled ? '#bfbfbf' : 'rgba(255,255,255,0.35)'}`,
                          color: cancelled ? '#999' : '#fff',
                          borderRadius: 6,
                          padding: '0 8px',
                          fontSize: 11.5,
                          fontWeight: 600,
                          overflow: 'hidden',
                          whiteSpace: 'nowrap',
                          textOverflow: 'ellipsis',
                          cursor: 'pointer',
                          zIndex: 12,
                          userSelect: 'none',
                          boxSizing: 'border-box',
                          textDecoration: cancelled ? 'line-through' : 'none',
                          boxShadow: '0 1px 3px rgba(0,0,0,0.18)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: showDetail ? 'space-between' : 'flex-start',
                          gap: 4
                        }}
                      >
                        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {b.customerName}
                        </span>
                        {showDetail && (
                          <span
                            style={{
                              fontSize: 10,
                              fontWeight: 700,
                              background: 'rgba(255,255,255,0.25)',
                              borderRadius: 8,
                              padding: '0 5px',
                              flexShrink: 0
                            }}
                          >
                            {nights}đ
                          </span>
                        )}
                        {block.width >= 60 && (
                          <Dropdown
                            trigger={['click']}
                            menu={{
                              items: buildQuickActions(b),
                              onClick: ({ key, domEvent }) => {
                                domEvent.stopPropagation()
                                onQuickAction(key, b)
                              }
                            }}
                          >
                            <span
                              title="Thao tác nhanh"
                              onMouseDown={(e) => e.stopPropagation()}
                              onClick={(e) => e.stopPropagation()}
                              style={{
                                flexShrink: 0,
                                display: 'flex',
                                alignItems: 'center',
                                cursor: 'pointer',
                                padding: '0 2px',
                                fontSize: 14,
                                opacity: 0.9
                              }}
                            >
                              <MoreOutlined/>
                            </span>
                          </Dropdown>
                        )}
                      </div>
                    </Tooltip>
                  )
                })}
              </div>
            </div>
          )
        })}

        {rooms.length === 0 && !loading && (
          <div style={{ textAlign: 'center', padding: 48, color: '#999' }}>
            Không có phòng phù hợp bộ lọc
          </div>
        )}
      </div>
    </div>
  )
}

export default CalendarTimeline
