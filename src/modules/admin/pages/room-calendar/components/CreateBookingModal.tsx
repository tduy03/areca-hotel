import { FC, useEffect, useState } from 'react'
import { DatePicker, Form, Input, InputNumber, Modal, Select } from 'antd'
import dayjs, { Dayjs } from 'dayjs'
import { notify } from 'src/utils/notify.util'
import { ENotify } from 'src/constants/enum'
import { BookingApi } from '../api/booking.api'
import { ICalendarRoom } from '../types/calendar.types'

interface CreateBookingModalProps {
  open: boolean
  onClose: () => void
  onSuccess: () => void
  rooms: ICalendarRoom[]
  defaultValues?: {
    roomId?: number
    checkIn?: Dayjs
    checkOut?: Dayjs
  }
}

const CreateBookingModal: FC<CreateBookingModalProps> = ({
  open,
  onClose,
  onSuccess,
  rooms,
  defaultValues
}) => {
  const [loading, setLoading] = useState(false)
  const [customerName, setCustomerName] = useState('')
  const [customerPhone, setCustomerPhone] = useState('')
  const [customerEmail, setCustomerEmail] = useState('')
  const [range, setRange] = useState<[Dayjs | null, Dayjs | null]>([null, null])
  const [selectedRoomIds, setSelectedRoomIds] = useState<number[]>([])
  const [adultCount, setAdultCount] = useState(1)
  const [childCount, setChildCount] = useState(0)
  const [note, setNote] = useState('')

  useEffect(() => {
    if (!open) return
    setCustomerName('')
    setCustomerPhone('')
    setCustomerEmail('')
    setRange([
      defaultValues?.checkIn || dayjs().startOf('day'),
      defaultValues?.checkOut || dayjs().startOf('day').add(1, 'day')
    ])
    setSelectedRoomIds(defaultValues?.roomId ? [defaultValues.roomId] : [])
    setAdultCount(1)
    setChildCount(0)
    setNote('')
  }, [open, defaultValues])

  const roomOptions = rooms.map((r) => ({
    label: `${r.roomNumber} - ${r.roomTypeName || ''}${r.floor ? ` · T${r.floor}` : ''}`,
    value: r.roomId,
    disabled: r.roomStatus !== 'AVAILABLE' && r.roomStatus !== 'RESERVED'
  }))

  const disabledDate = (d: Dayjs) => d.isBefore(dayjs().startOf('day'))

  const submit = async () => {
    if (!customerName.trim()) {
      notify({ type: ENotify.WARNING, message: 'Vui lòng nhập tên khách hàng' })
      return
    }
    if (!range[0] || !range[1] || !range[1].isAfter(range[0])) {
      notify({ type: ENotify.WARNING, message: 'Vui lòng chọn ngày nhận và trả hợp lệ' })
      return
    }
    if (selectedRoomIds.length === 0) {
      notify({ type: ENotify.WARNING, message: 'Vui lòng chọn ít nhất 1 phòng' })
      return
    }
    try {
      setLoading(true)
      const res = await BookingApi.create({
        customerName: customerName.trim(),
        customerEmail: customerEmail.trim() || undefined,
        customerPhone: customerPhone.trim() || undefined,
        checkInDate: range[0].format('YYYY-MM-DD'),
        checkOutDate: range[1].format('YYYY-MM-DD'),
        adultCount,
        childCount,
        note: note.trim() || undefined,
        roomIds: selectedRoomIds
      })
      if (res.data.status === 201 || res.data.status === 200) {
        notify({ type: ENotify.SUCCESS, message: res.data.message || 'Tạo booking thành công' })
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
      title="Tạo booking mới"
      width={580}
      confirmLoading={loading}
      okText="Tạo booking"
      onOk={submit}
      onCancel={onClose}
    >
      <Form layout="vertical" style={{ marginTop: 8 }}>
        <Form.Item label="Tên khách hàng" required>
          <Input
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            placeholder="Nguyễn Văn A"
            maxLength={150}
          />
        </Form.Item>

        <div style={{ display: 'flex', gap: 12 }}>
          <Form.Item label="Số điện thoại" style={{ flex: 1 }}>
            <Input
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
              placeholder="0901234567"
              maxLength={20}
            />
          </Form.Item>
          <Form.Item label="Email" style={{ flex: 1 }}>
            <Input
              value={customerEmail}
              onChange={(e) => setCustomerEmail(e.target.value)}
              placeholder="email@gmail.com"
              maxLength={150}
            />
          </Form.Item>
        </div>

        <Form.Item label="Ngày nhận / trả phòng" required>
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

        <Form.Item label="Phòng" required>
          <Select
            mode="multiple"
            options={roomOptions}
            value={selectedRoomIds}
            onChange={setSelectedRoomIds}
            placeholder="Chọn phòng"
            optionFilterProp="label"
            maxTagCount={3}
          />
        </Form.Item>

        <div style={{ display: 'flex', gap: 12 }}>
          <Form.Item label="Người lớn" style={{ flex: 1 }}>
            <InputNumber
              min={1}
              max={20}
              value={adultCount}
              onChange={(val) => setAdultCount(val || 1)}
              style={{ width: '100%' }}
            />
          </Form.Item>
          <Form.Item label="Trẻ em" style={{ flex: 1 }}>
            <InputNumber
              min={0}
              max={20}
              value={childCount}
              onChange={(val) => setChildCount(val || 0)}
              style={{ width: '100%' }}
            />
          </Form.Item>
        </div>

        <Form.Item label="Ghi chú">
          <Input.TextArea
            rows={2}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Yêu cầu đặc biệt..."
            maxLength={500}
          />
        </Form.Item>
      </Form>
    </Modal>
  )
}

export default CreateBookingModal
