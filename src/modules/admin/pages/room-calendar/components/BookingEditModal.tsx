import { FC, useEffect, useState } from 'react'
import { Button, DatePicker, Form, Modal, Select, Typography } from 'antd'
import dayjs, { Dayjs } from 'dayjs'
import { notify } from 'src/utils/notify.util'
import { ENotify } from 'src/constants/enum'
import { BookingApi } from '../api/booking.api'
import { IBooking, ICalendarRoom } from '../types/calendar.types'

interface BookingEditModalProps {
  open: boolean
  mode: 'reschedule' | 'change-room'
  booking: IBooking | null
  rooms: ICalendarRoom[]
  onClose: () => void
  onSuccess: () => void
  onSwitchMode: (mode: 'reschedule' | 'change-room') => void
}

const BookingEditModal: FC<BookingEditModalProps> = ({
  open,
  mode,
  booking,
  rooms,
  onClose,
  onSuccess,
  onSwitchMode
}) => {
  const [loading, setLoading] = useState(false)
  const [range, setRange] = useState<[Dayjs | null, Dayjs | null]>([null, null])
  const [currentRoomId, setCurrentRoomId] = useState<number | null>(null)
  const [newRoomId, setNewRoomId] = useState<number | null>(null)

  useEffect(() => {
    if (!booking) return
    if (mode === 'reschedule') {
      setRange([
        dayjs(booking.checkInDate).startOf('day'),
        dayjs(booking.checkOutDate).startOf('day')
      ])
      setCurrentRoomId(null)
      setNewRoomId(null)
    } else {
      setCurrentRoomId(booking.bookingRooms?.[0]?.roomId ?? null)
      setNewRoomId(null)
      setRange([null, null])
    }
  }, [booking, mode])

  const roomOptions = rooms.map((r) => ({
    label: `${r.roomNumber} - ${r.roomTypeName || ''}${r.floor ? ` · T${r.floor}` : ''} [${r.roomStatus}]`,
    value: r.roomId,
    roomStatus: r.roomStatus
  }))

  const currentRoomOptions = booking
    ? booking.bookingRooms.map((br) => ({
      label: `Phòng ${br.roomNumber}`,
      value: br.roomId
    }))
    : []

  const disabledDate = (d: Dayjs) => d.isBefore(dayjs().startOf('day'))

  const submit = async () => {
    if (!booking) return
    if (mode === 'reschedule') {
      if (!range[0] || !range[1]) {
        notify({ type: ENotify.WARNING, message: 'Vui lòng chọn ngày nhận và trả phòng' })
        return
      }
      if (!range[1].isAfter(range[0])) {
        notify({ type: ENotify.WARNING, message: 'Ngày trả phải sau ngày nhận' })
        return
      }
      try {
        setLoading(true)
        const res = await BookingApi.reschedule(booking.id, {
          checkInDate: range[0].format('YYYY-MM-DD'),
          checkOutDate: range[1].format('YYYY-MM-DD')
        })
        if (res.data.status === 200) {
          notify({ type: ENotify.SUCCESS, message: res.data.message || 'Cập nhật thành công' })
          onSuccess()
          onClose()
        } else {
          notify({ type: ENotify.ERROR, message: res.data.message || 'Có lỗi xảy ra' })
        }
      } catch (err: any) {
        notify({ type: ENotify.ERROR, message: err?.response?.data?.message || 'Có lỗi xảy ra' })
      } finally {
        setLoading(false)
      }
      return
    }

    // change-room
    if (!currentRoomId || !newRoomId) {
      notify({ type: ENotify.WARNING, message: 'Vui lòng chọn phòng hiện tại và phòng mới' })
      return
    }
    if (currentRoomId === newRoomId) {
      notify({ type: ENotify.WARNING, message: 'Phòng mới phải khác phòng hiện tại' })
      return
    }
    try {
      setLoading(true)
      const res = await BookingApi.changeRoom(booking.id, {
        roomId: currentRoomId,
        newRoomId
      })
      if (res.data.status === 200) {
        notify({ type: ENotify.SUCCESS, message: res.data.message || 'Chuyển phòng thành công' })
        onSuccess()
        onClose()
      } else {
        notify({ type: ENotify.ERROR, message: res.data.message || 'Có lỗi xảy ra' })
      }
    } catch (err: any) {
      notify({ type: ENotify.ERROR, message: err?.response?.data?.message || 'Có lỗi xảy ra' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal
      open={open}
      title={mode === 'reschedule' ? 'Sửa ngày đặt phòng' : 'Chuyển phòng'}
      width={520}
      confirmLoading={loading}
      okText={mode === 'reschedule' ? 'Cập nhật ngày' : 'Chuyển phòng'}
      onOk={submit}
      onCancel={onClose}
      afterOpenChange={() => {
        // reset tab-change state if opened in change-room without room pick
      }}
      footer={
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography.Link
            style={{ fontSize: 13 }}
            onClick={() => onSwitchMode(mode === 'reschedule' ? 'change-room' : 'reschedule')}
          >
            {mode === 'reschedule' ? 'Chuyển phòng thay vì sửa ngày?' : 'Sửa ngày thay vì chuyển phòng?'}
          </Typography.Link>
          <div style={{ display: 'flex', gap: 8 }}>
            <Button onClick={onClose} disabled={loading}>
              Hủy
            </Button>
            <Button type="primary" onClick={submit} loading={loading}>
              {mode === 'reschedule' ? 'Cập nhật ngày' : 'Chuyển phòng'}
            </Button>
          </div>
        </div>
      }
    >
      {booking && (
        <Form layout="vertical" style={{ marginTop: 8 }}>
          {mode === 'reschedule'
            ? (
              <Form.Item label="Khoảng ngày" required>
                <DatePicker.RangePicker
                  style={{ width: '100%' }}
                  value={range}
                  format="DD/MM/YYYY"
                  disabledDate={disabledDate}
                  onChange={(val) => {
                    if (val && val[0] && val[1]) setRange([val[0], val[1]])
                  }}
                />
              </Form.Item>
              )
            : (
              <>
                {currentRoomOptions.length > 1 && (
                  <Form.Item label="Phòng cần chuyển">
                    <Select
                      options={currentRoomOptions}
                      value={currentRoomId}
                      onChange={setCurrentRoomId}
                      placeholder="Chọn phòng cần đổi"
                    />
                  </Form.Item>
                )}
                <Form.Item label="Phòng mới" required>
                  <Select
                    showSearch
                    optionFilterProp="label"
                    options={roomOptions}
                    value={newRoomId}
                    onChange={setNewRoomId}
                    placeholder="Chọn phòng mới"
                  />
                </Form.Item>
              </>
              )}
        </Form>
      )}
    </Modal>
  )
}

export default BookingEditModal
