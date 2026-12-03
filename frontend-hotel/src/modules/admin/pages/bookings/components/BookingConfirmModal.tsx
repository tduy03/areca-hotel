import { FC, useState, useEffect } from 'react'
import { Modal, Select, Form, Space, Alert, Tag } from 'antd'
import { CheckCircleOutlined, HomeOutlined } from '@ant-design/icons'
import { notify } from 'src/utils/notify.util'
import { ENotify } from 'src/constants/enum'
import { BookingApi } from '../api/booking.api'
import { RoomApi } from '../../rooms/api/room.api'
import { UserApi } from '../../users/api/user.api'
import { IRoomOption } from '../../rooms/types/room.types'
import { roomStatusLabel } from '../../rooms/constants/room.constants'
import { IBookingItem } from '../types/booking.types'
import { IUser } from '../../users/types/user.types'
import dayjs from 'dayjs'

interface BookingConfirmModalProps {
  open: boolean
  booking: IBookingItem | null
  onClose: () => void
  onSuccess: () => void
}

const BookingConfirmModal: FC<BookingConfirmModalProps> = ({
  open,
  booking,
  onClose,
  onSuccess
}) => {
  const [loading, setLoading] = useState(false)
  const [rooms, setRooms] = useState<IRoomOption[]>([])
  const [selectedRoomIds, setSelectedRoomIds] = useState<number[]>([])
  const [staffList, setStaffList] = useState<IUser[]>([])
  const [loadingStaff, setLoadingStaff] = useState(false)
  const [form] = Form.useForm()

  useEffect(() => {
    if (!open || !booking) return

    // Pre-populate if already assigned
    const currentRoomIds = booking.bookingRooms?.map((br) => br.roomId) || []
    setSelectedRoomIds(currentRoomIds)

    // Load rooms
    RoomApi.getOptions()
      .then((res) => {
        setRooms(res.data?.data || [])
      })
      .catch(() => {})
  }, [open, booking])

  // Load staff/sale options when modal opens
  useEffect(() => {
    if (!open || !booking) return

    setLoadingStaff(true)
    UserApi.getAll({ status: 1, pageSize: 100 })
      .then((res) => {
        const data = res.data?.data
        const users = Array.isArray(data) ? data : (data?.items || [])
        const staff = users.filter(
          (u: IUser) => u.status === 1 && !u.roles?.some((r) => r.code === 'SUPER_ADMIN')
        )
        setStaffList(staff)
      })
      .catch(() => {})
      .finally(() => setLoadingStaff(false))
  }, [open, booking])

  if (!booking) return null

  // Filter available rooms for this booking's room type
  const targetRoomTypeId = booking.roomTypeId || booking.bookingRooms?.[0]?.roomTypeId
  const availableRooms = rooms.filter((r) => !targetRoomTypeId || r.roomTypeId === targetRoomTypeId)

  const handleConfirm = async () => {
    try {
      setLoading(true)
      const fields = await form.validateFields()
      const res = await BookingApi.confirm(booking.id, {
        roomIds: selectedRoomIds.length > 0 ? selectedRoomIds : undefined,
        saleStaff: fields.saleStaff || undefined
      })

      if (res.data?.status === 200 || res.data?.status === 201) {
        notify({
          type: ENotify.SUCCESS,
          message: `Đã xác nhận thành công đơn đặt phòng ${booking.bookingCode}`
        })
        onSuccess()
        onClose()
      } else {
        notify({ type: ENotify.ERROR, message: res.data?.message || 'Có lỗi xảy ra' })
      }
    } catch (err: any) {
      notify({
        type: ENotify.ERROR,
        message: err?.response?.data?.message || 'Không thể xác nhận đơn đặt phòng'
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal
      open={open}
      title={
        <Space>
          <CheckCircleOutlined style={{ color: '#52c41a' }}/>
          <span>Xác nhận đơn đặt phòng: {booking.bookingCode}</span>
        </Space>
      }
      onCancel={onClose}
      onOk={handleConfirm}
      okText="Xác nhận thành công"
      confirmLoading={loading}
      okButtonProps={{ style: { backgroundColor: '#52c41a', borderColor: '#52c41a' } }}
      width={560}
      destroyOnClose
    >
      <div style={{ marginTop: 12 }}>
        <Alert
          type="info"
          showIcon
          // message="Chuyển trạng thái từ Đơn xử lý sang Đơn xác nhận"
          description={
            <div>
              Khách hàng: <strong>{booking.customerName}</strong> ({booking.customerPhone || 'Không có SĐT'})<br/>
              Thời gian: <strong>{dayjs(booking.checkInDate).format('DD/MM/YYYY')}</strong> &rarr; <strong>{dayjs(booking.checkOutDate).format('DD/MM/YYYY')}</strong><br/>
              Hạng phòng: <Tag color="blue">{booking.roomTypeName || 'Chưa chọn hạng phòng'}</Tag> - Số lượng: <strong>{booking.roomCount}</strong> phòng
            </div>
          }
          style={{ marginBottom: 16 }}
        />

        <Form layout="vertical" form={form}>
          <Form.Item
            label={
              <Space>
                <HomeOutlined/>
                <span>Chọn / xác nhận phòng thực tế cho đơn này:</span>
              </Space>
            }
          >
            <Select
              mode="multiple"
              placeholder="Chọn phòng thực tế thuộc hạng phòng"
              value={selectedRoomIds}
              onChange={setSelectedRoomIds}
              options={availableRooms.map((r) => ({
                label: `Phòng ${r.roomNumber}${r.roomName ? ` (${r.roomName})` : ''}${r.floor ? ` - Tầng ${r.floor}` : ''} [${roomStatusLabel(r.status)}]`,
                value: r.id
              }))}
              optionFilterProp="label"
              style={{ width: '100%' }}
            />
          </Form.Item>

          <Form.Item label="Sale phụ trách" name="saleStaff">
            <Select
              placeholder="Chọn nhân viên phụ trách"
              allowClear
              showSearch
              optionFilterProp="label"
              notFoundContent={loadingStaff ? 'Đang tải...' : 'Không tìm thấy nhân viên'}
              options={staffList.map((s) => ({
                label: `${s.fullName}${s.phone ? ` (${s.phone})` : ''}${s.departmentName ? ` - ${s.departmentName}` : ''}`,
                value: s.fullName
              }))}
              defaultValue={booking.saleStaff}
              style={{ width: '100%' }}
            />
          </Form.Item>
        </Form>
      </div>
    </Modal>
  )
}

export default BookingConfirmModal
