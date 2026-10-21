import { FC, useState } from 'react'
import { Modal, Typography, Space, Alert, Tag, Descriptions } from 'antd'
import { CloseCircleOutlined, LoginOutlined, LogoutOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'
import { notify } from 'src/utils/notify.util'
import { ENotify } from 'src/constants/enum'
import { BookingApi } from '../api/booking.api'
import { IBookingItem } from '../types/booking.types'

const { Text } = Typography

export type TBookingActionType = 'CHECK_IN' | 'CHECK_OUT' | 'CANCEL'

interface BookingActionModalProps {
  open: boolean
  booking: IBookingItem | null
  action: TBookingActionType | null
  onClose: () => void
  onSuccess: () => void
}

interface IActionConfig {
  title: string
  okText: string
  alertType: 'info' | 'warning' | 'error'
  alertMessage: string
  alertDescription: string
  successMessage: string
  errorMessage: string
  icon: React.ReactNode
  danger?: boolean
  okButtonStyle?: React.CSSProperties
  // Chỉ hiện cảnh báo, ẩn bảng thông tin chi tiết đơn (dùng cho popup Hủy đơn)
  alertOnly?: boolean
}

const ACTION_CONFIG: Record<TBookingActionType, IActionConfig> = {
  CHECK_IN: {
    title: 'Nhận phòng (Check-in)',
    okText: 'Xác nhận nhận phòng',
    alertType: 'info',
    alertMessage: 'Chuyển trạng thái đơn từ Đơn xác nhận sang Đang lưu trú',
    alertDescription:
      'Sau khi nhận phòng, đơn sẽ hiển thị ở tab "Đơn đang lưu trú" và phòng đã xếp được ghi nhận khách đang ở.',
    successMessage: 'Đã nhận phòng cho đơn',
    errorMessage: 'Không thể nhận phòng cho đơn đặt phòng',
    icon: <LoginOutlined style={{ color: '#1677ff' }}/>,
    okButtonStyle: { backgroundColor: '#1677ff', borderColor: '#1677ff' }
  },
  CHECK_OUT: {
    title: 'Trả phòng (Check-out)',
    okText: 'Xác nhận trả phòng',
    alertType: 'warning',
    alertMessage: 'Chuyển trạng thái đơn từ Đang lưu trú sang Đơn hoàn thành',
    alertDescription:
      'Sau khi trả phòng, đơn sẽ chuyển sang tab "Đơn hoàn thành" và không thể nhận/trả phòng lại. Vui lòng kiểm tra công nợ trước khi xác nhận.',
    successMessage: 'Đã trả phòng cho đơn',
    errorMessage: 'Không thể trả phòng cho đơn đặt phòng',
    icon: <LogoutOutlined style={{ color: '#722ed1' }}/>,
    okButtonStyle: { backgroundColor: '#722ed1', borderColor: '#722ed1' }
  },
  CANCEL: {
    title: 'Hủy đơn đặt phòng',
    okText: 'Xác nhận hủy đơn',
    alertType: 'error',
    alertMessage: 'Đơn sẽ bị hủy và không thể khôi phục',
    alertDescription:
      'Phòng đã xếp cho đơn (nếu có) sẽ được giải phóng về quỹ phòng trống. Nếu khách đã đặt cọc, vui lòng xử lý hoàn cọc trước khi hủy.',
    successMessage: 'Đã hủy đơn đặt phòng',
    errorMessage: 'Không thể hủy đơn đặt phòng',
    icon: <CloseCircleOutlined style={{ color: '#ff4d4f' }}/>,
    danger: true,
    alertOnly: true
  }
}

const statusLabel = (status: string) => {
  switch (status) {
    case 'PENDING':
      return <Tag color="orange">Đơn đang xử lý</Tag>
    case 'CONFIRMED':
      return <Tag color="green">Đơn xác nhận</Tag>
    case 'CHECKED_IN':
      return <Tag color="blue">Đang lưu trú</Tag>
    case 'CHECKED_OUT':
      return <Tag color="purple">Đã hoàn thành</Tag>
    case 'CANCELLED':
      return <Tag color="default">Đã hủy</Tag>
    default:
      return <Tag>{status}</Tag>
  }
}

const BookingActionModal: FC<BookingActionModalProps> = ({
  open,
  booking,
  action,
  onClose,
  onSuccess
}) => {
  const [loading, setLoading] = useState(false)

  if (!booking || !action) return null

  const config = ACTION_CONFIG[action]

  const handleSubmit = async () => {
    try {
      setLoading(true)
      const res = action === 'CANCEL'
        ? await BookingApi.cancel(booking.id)
        : await BookingApi.updateStatus(
          booking.id,
          action === 'CHECK_IN' ? 'CHECKED_IN' : 'CHECKED_OUT'
        )

      if (res.data?.status === 200) {
        notify({
          type: ENotify.SUCCESS,
          message: `${config.successMessage} ${booking.bookingCode}`
        })
        onSuccess()
        onClose()
      } else {
        notify({ type: ENotify.ERROR, message: res.data?.message || 'Có lỗi xảy ra' })
      }
    } catch (err: any) {
      notify({
        type: ENotify.ERROR,
        message: err?.response?.data?.message || config.errorMessage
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
          {config.icon}
          <span>{config.title}: {booking.bookingCode}</span>
        </Space>
      }
      onCancel={onClose}
      onOk={handleSubmit}
      okText={config.okText}
      cancelText="Đóng"
      confirmLoading={loading}
      okButtonProps={{ danger: config.danger, style: config.okButtonStyle }}
      width={560}
      destroyOnClose
    >
      <div style={{ marginTop: 12 }}>
        <Alert
          type={config.alertType}
          showIcon
          message={config.alertMessage}
          description={config.alertDescription}
          style={{ marginBottom: config.alertOnly ? 0 : 16 }}
        />

        {!config.alertOnly && (
          <Descriptions size="small" column={1} bordered>
            <Descriptions.Item label="Khách hàng">
              <strong>{booking.customerName}</strong>
              {booking.customerPhone ? ` - ${booking.customerPhone}` : ''}
            </Descriptions.Item>
            <Descriptions.Item label="Thời gian lưu trú">
              {dayjs(booking.checkInDate).format('DD/MM/YYYY')} →{' '}
              {dayjs(booking.checkOutDate).format('DD/MM/YYYY')}
            </Descriptions.Item>
            <Descriptions.Item label="Hạng phòng & số lượng">
              <Tag color="blue">{booking.roomTypeName || 'Chưa chọn hạng phòng'}</Tag> -{' '}
              <strong>{booking.roomCount}</strong> phòng
            </Descriptions.Item>
            <Descriptions.Item label="Phòng thực tế">
              {booking.bookingRooms && booking.bookingRooms.length > 0
                ? (
                  <Space wrap>
                    {booking.bookingRooms.map((br) => (
                      <Tag key={br.id} color="geekblue">P{br.roomNumber || br.roomId}</Tag>
                    ))}
                  </Space>
                  )
                : (
                  <Text type="secondary">Chưa xếp phòng</Text>
                  )}
            </Descriptions.Item>
            <Descriptions.Item label="Trạng thái hiện tại">
              {statusLabel(booking.status)}
            </Descriptions.Item>
          </Descriptions>
        )}
      </div>
    </Modal>
  )
}

export default BookingActionModal
