import { FC } from 'react'
import { Button, Descriptions, Modal, Tag, Typography } from 'antd'
import dayjs, { Dayjs } from 'dayjs'
import { IBooking, ICalendarRoom } from '../types/calendar.types'
import {
  bookingStatusColor,
  bookingStatusLabel,
  roomDotColor,
  roomStateLabel,
  roomStateTagColor
} from '../constants/calendar.constants'

const findActiveBooking = (roomId: number, date: Dayjs, bookings: IBooking[]) => {
  const d = date.startOf('day')
  return bookings.find(
    (b) =>
      ['PENDING', 'CONFIRMED', 'CHECKED_IN'].includes(b.status) &&
      b.bookingRooms.some((br) => br.roomId === roomId) &&
      !dayjs(b.checkInDate).startOf('day').isAfter(d) &&
      dayjs(b.checkOutDate).startOf('day').isAfter(d)
  )
}

interface RoomCellModalProps {
  open: boolean
  room: ICalendarRoom | null
  date: Dayjs
  bookings: IBooking[]
  onClose: () => void
  onOpenBooking: (bookingId: number) => void
  onCreateBooking: (roomId: number, checkIn: Dayjs, checkOut: Dayjs) => void
}

const RoomCellModal: FC<RoomCellModalProps> = ({
  open,
  room,
  date,
  bookings,
  onClose,
  onOpenBooking,
  onCreateBooking
}) => {
  const activeBooking = room ? findActiveBooking(room.roomId, date, bookings) : undefined

  return (
    <Modal
      open={open}
      title={
        room
          ? (
            <span>
              Phòng <strong>{room.roomNumber}</strong>
              <span style={{ fontSize: 13, color: '#999', marginLeft: 8 }}>
                {date.format('dddd DD/MM/YYYY')}
              </span>
            </span>
            )
          : 'Chi tiết phòng'
      }
      width={560}
      footer={null}
      onCancel={onClose}
    >
      {room && (
        <>
          <Descriptions bordered size="small" column={{ xs: 1, sm: 2 }} style={{ marginBottom: 20 }}>
            <Descriptions.Item label="Trạng thái hiện tại">
              <Tag color={roomStateTagColor(room.roomStatus)}>{roomStateLabel(room.roomStatus)}</Tag>
            </Descriptions.Item>
            <Descriptions.Item label="Loại phòng">{room.roomTypeName}</Descriptions.Item>
            <Descriptions.Item label="Tầng">{room.floor || '—'}</Descriptions.Item>
            <Descriptions.Item label="Mã phòng">
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <span
                  style={{
                    width: 9,
                    height: 9,
                    borderRadius: 3,
                    display: 'inline-block',
                    background: roomDotColor(room.roomStatus)
                  }}
                />
                {room.roomNumber}
              </span>
            </Descriptions.Item>
          </Descriptions>

          <div style={{ marginBottom: 12 }}>
            <div style={{ fontWeight: 600, marginBottom: 8 }}>Booking trong ngày</div>
            {activeBooking
              ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <Tag color={bookingStatusColor(activeBooking.status)}>
                    {activeBooking.bookingCode} · {bookingStatusLabel(activeBooking.status)}
                  </Tag>
                  <Typography.Link onClick={() => onOpenBooking(activeBooking.id)}>
                    Xem chi tiết & sửa
                  </Typography.Link>
                </div>
                )
              : (
                <span style={{ color: '#999' }}>Không có booking nào cho phòng này ngày {date.format('DD/MM/YYYY')}</span>
                )}
          </div>

          <Button
            type="primary"
            ghost
            icon={<span>+</span>}
            onClick={() => onCreateBooking(room.roomId, date, date.add(1, 'day'))}
            style={{ marginTop: 4 }}
          >
            Tạo booking mới cho phòng này
          </Button>
        </>
      )}
    </Modal>
  )
}

export default RoomCellModal
