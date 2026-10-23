import { FC, useState } from 'react'
import {
  Modal,
  Descriptions,
  Tag,
  Button,
  Space,
  Typography,
  Card
} from 'antd'
import {
  CheckCircleOutlined,
  CloseCircleOutlined,
  LoginOutlined,
  LogoutOutlined,
  UserOutlined,
  CalendarOutlined,
  DollarOutlined,
  FileTextOutlined,
  InfoCircleOutlined,
  CreditCardOutlined
} from '@ant-design/icons'
import dayjs from 'dayjs'
import { IBookingItem } from '../types/booking.types'
import { TBookingActionType } from './BookingActionModal'
import { bookingStatusLabel } from '../../room-calendar/constants/calendar.constants'
import {
  EPaymentMethod,
  EPaymentStatus,
  EPaymentType,
  EBookingPaymentMethod,
  PAYMENT_METHOD_LABELS,
  PAYMENT_TYPE_LABELS,
  PAYMENT_STATUS_LABELS,
  PAYMENT_STATUS_COLORS,
  BOOKING_PAYMENT_METHOD_LABELS
} from '../types/payment.types'
import PaymentModal from './PaymentModal'

const { Text } = Typography

interface BookingDetailModalProps {
  open: boolean
  booking: IBookingItem | null
  onClose: () => void
  onOpenConfirm: (booking: IBookingItem) => void
  onOpenAction: (booking: IBookingItem, action: TBookingActionType) => void
  onOpenPayment: (booking: IBookingItem) => void
}

const statusTag = (status: string) => {
  const label = bookingStatusLabel(status)
  const colorMap: Record<string, string> = {
    PENDING: 'orange',
    CONFIRMED: 'green',
    CHECKED_IN: 'blue',
    CHECKED_OUT: 'purple',
    COMPLETED: 'purple',
    CANCELLED: 'default'
  }
  return <Tag color={colorMap[status] || 'default'}>{label}</Tag>
}

const channelLabel = (channel?: string | null) => {
  const map: Record<string, string> = {
    DIRECT: 'Trực tiếp / Hotline',
    AGODA: 'Agoda',
    BOOKING_COM: 'Booking.com',
    TRAVELOKA: 'Traveloka',
    FACEBOOK: 'Fanpage Facebook',
    ZALO: 'Zalo OA',
    WEBSITE: 'Website',
    OTHER: 'Khác'
  }
  return (channel && map[channel]) || channel || 'Trực tiếp'
}

const formatVND = (val?: number) => {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(val || 0)
}

const BookingDetailModal: FC<BookingDetailModalProps> = ({
  open,
  booking,
  onClose,
  onOpenConfirm,
  onOpenAction,
  onOpenPayment
}) => {
  const [paymentModalOpen, setPaymentModalOpen] = useState(false)

  const handleOpenPayment = () => {
    if (booking) {
      onOpenPayment(booking)
      setPaymentModalOpen(true)
    }
  }

  const handlePaymentClose = () => {
    setPaymentModalOpen(false)
  }

  const handlePaymentSuccess = () => {
    setPaymentModalOpen(false)
  }
  if (!booking) return null

  return (
    <Modal
      open={open}
      title={
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingRight: 24 }}>
          <Space>
            <CalendarOutlined style={{ color: '#1677ff' }}/>
            <span>Chi tiết đơn: {booking.bookingCode}</span>
            {statusTag(booking.status)}
            {booking.deposit > 0 && <Tag color="gold">Đã cọc {formatVND(booking.deposit)}</Tag>}
          </Space>
        </div>
      }
      width={850}
      style={{ top: 20 }}
      onCancel={onClose}
      footer={[
        booking.status === 'PENDING' && (
          <Button
            key="confirm"
            type="primary"
            icon={<CheckCircleOutlined/>}
            style={{ backgroundColor: '#52c41a', borderColor: '#52c41a' }}
            onClick={() => {
              onClose()
              onOpenConfirm(booking)
            }}
          >
            Tích xác nhận thành công
          </Button>
        ),
        booking.status === 'CONFIRMED' && (
          <Button
            key="checkin"
            type="primary"
            icon={<LoginOutlined/>}
            onClick={() => {
              onClose()
              onOpenAction(booking, 'CHECK_IN')
            }}
          >
            Nhận phòng (Check-in)
          </Button>
        ),
        booking.status === 'CHECKED_IN' && (
          <Button
            key="checkout"
            type="primary"
            icon={<LogoutOutlined/>}
            onClick={() => {
              onClose()
              onOpenAction(booking, 'CHECK_OUT')
            }}
          >
            Trả phòng (Check-out)
          </Button>
        ),
        booking.status !== 'CANCELLED' && booking.status !== 'CHECKED_OUT' && (
          <Button
            key="cancel"
            danger
            icon={<CloseCircleOutlined/>}
            onClick={() => {
              onClose()
              onOpenAction(booking, 'CANCEL')
            }}
          >
            Hủy đơn
          </Button>
        ),
        // Xác nhận thanh toán - hiển thị khi booking đã xác nhận (CONFIRMED, CHECKED_IN) và còn nợ
        (booking.status === 'CONFIRMED' || booking.status === 'CHECKED_IN') &&
        (booking.remainingAmount || 0) > 0 && (
          <Button
            key="payment"
            type="primary"
            icon={<CreditCardOutlined/>}
            style={{ backgroundColor: '#52c41a', borderColor: '#52c41a' }}
            onClick={handleOpenPayment}
          >
            Xác nhận thanh toán
          </Button>
        ),
        <Button key="close" onClick={onClose}>
          Đóng
        </Button>
      ]}
    >
      <div style={{ maxHeight: '75vh', overflowY: 'auto', paddingRight: 8 }}>
        {/* 1. KHÁCH HÀNG */}
        <Card size="small" title={<Space><UserOutlined/><span>Thông tin khách hàng</span></Space>} style={{ marginBottom: 12 }}>
          <Descriptions size="small" column={3} bordered>
            <Descriptions.Item label="Tên khách hàng">
              <strong>{booking.customerName}</strong>
            </Descriptions.Item>
            <Descriptions.Item label="Số điện thoại">
              {booking.customerPhone || '—'}
            </Descriptions.Item>
            <Descriptions.Item label="Email">
              {booking.customerEmail || '—'}
            </Descriptions.Item>
            <Descriptions.Item label="Địa chỉ">
              {booking.customerAddress || '—'}
            </Descriptions.Item>
            <Descriptions.Item label="Số lượng khách">
              {booking.adultCount} Người lớn
              {booking.childCount > 0 && `, ${booking.childCount} Trẻ em`}
              {booking.babyCount > 0 && `, ${booking.babyCount} Em bé`}
            </Descriptions.Item>
            <Descriptions.Item label="Ngày tạo đơn">
              {dayjs(booking.createdAt).format('DD/MM/YYYY HH:mm')}
            </Descriptions.Item>
          </Descriptions>
        </Card>

        {/* 2. THÔNG TIN PHÒNG */}
        <Card size="small" title={<Space><CalendarOutlined/><span>Thông tin đặt phòng</span></Space>} style={{ marginBottom: 12 }}>
          <Descriptions size="small" column={3} bordered>
            <Descriptions.Item label="Hạng phòng">
              <Tag color="blue">{booking.roomTypeName || 'Chưa xác định'}</Tag>
            </Descriptions.Item>
            <Descriptions.Item label="Số lượng phòng">
              <strong>{booking.roomCount}</strong> phòng
            </Descriptions.Item>
            <Descriptions.Item label="Xếp phòng">
              {booking.isRoomAssigned
                ? (
                  <Tag color="green">Đã xếp phòng</Tag>
                  )
                : (
                  <Tag color="orange">Chưa xếp phòng</Tag>
                  )}
            </Descriptions.Item>
            <Descriptions.Item label="Ngày nhận phòng">
              <strong style={{ color: '#0958d9' }}>{dayjs(booking.checkInDate).format('DD/MM/YYYY')}</strong>
            </Descriptions.Item>
            <Descriptions.Item label="Ngày trả phòng">
              <strong style={{ color: '#d46b08' }}>{dayjs(booking.checkOutDate).format('DD/MM/YYYY')}</strong>
            </Descriptions.Item>
            <Descriptions.Item label="Số đêm lưu trú">
              {dayjs(booking.checkOutDate).diff(dayjs(booking.checkInDate), 'day')} đêm
            </Descriptions.Item>
            <Descriptions.Item label="Phòng thực tế" span={3}>
              {booking.bookingRooms && booking.bookingRooms.length > 0
                ? (
                  <Space wrap>
                    {booking.bookingRooms.map((br) => (
                      <Tag key={br.id} color="geekblue" style={{ fontSize: 13, padding: '2px 8px' }}>
                        Phòng {br.roomNumber || br.roomId} {br.roomName ? `(${br.roomName})` : ''} - {formatVND(br.totalPrice)}
                      </Tag>
                    ))}
                  </Space>
                  )
                : (
                  <Text type="secondary">Chưa gán phòng thực tế</Text>
                  )}
            </Descriptions.Item>
          </Descriptions>
        </Card>

        {/* 3. KÊNH ĐẶT & GHI CHÚ */}
        <Card size="small" title={<Space><InfoCircleOutlined/><span>Kênh đặt & Nhân sự</span></Space>} style={{ marginBottom: 12 }}>
          <Descriptions size="small" column={3} bordered>
            <Descriptions.Item label="Kênh đặt">
              <Tag color="cyan">{channelLabel(booking.channel)}</Tag>
            </Descriptions.Item>
            <Descriptions.Item label="Sale phụ trách">
              {booking.saleStaff || '—'}
            </Descriptions.Item>
            <Descriptions.Item label="Hình thức thanh toán">
              {booking.paymentMethod
                ? PAYMENT_METHOD_LABELS[booking.paymentMethod as EPaymentMethod] ||
                  BOOKING_PAYMENT_METHOD_LABELS[booking.paymentMethod as EBookingPaymentMethod] ||
                  booking.paymentMethod
                : 'Tiền mặt'}
            </Descriptions.Item>
            <Descriptions.Item label="Yêu cầu riêng" span={3}>
              {booking.specialRequest || '—'}
            </Descriptions.Item>
            <Descriptions.Item label="Ghi chú nội bộ" span={3}>
              {booking.internalNote || '—'}
            </Descriptions.Item>
          </Descriptions>
        </Card>

        {/* 4. TÀI CHÍNH & THANH TOÁN */}
        <Card size="small" title={<Space><DollarOutlined/><span>Tài chính & Thanh toán</span></Space>} style={{ marginBottom: 12 }}>
          <Descriptions size="small" column={2} bordered>
            <Descriptions.Item label="Đơn giá tham khảo">
              {formatVND(booking.unitPrice)} / đêm
            </Descriptions.Item>
            <Descriptions.Item label="Tiền phòng">
              {formatVND(booking.totalPrice)}
            </Descriptions.Item>
            <Descriptions.Item label="Phụ thu">
              + {formatVND(booking.surcharge)}
            </Descriptions.Item>
            <Descriptions.Item label="Giảm trừ">
              - {formatVND(booking.discountAmount)}
            </Descriptions.Item>
            <Descriptions.Item label="Tổng tiền cần thanh toán">
              <strong style={{ fontSize: 15, color: '#cf1322' }}>{formatVND(booking.payableAmount)}</strong>
            </Descriptions.Item>
            <Descriptions.Item label="Đã thanh toán">
              <strong style={{ fontSize: 15, color: '#389e0d' }}>{formatVND(booking.deposit)}</strong>
            </Descriptions.Item>
            <Descriptions.Item label="Số tiền còn lại cần thu" span={2}>
              <strong style={{ fontSize: 16, color: '#d46b08' }}>{formatVND(booking.remainingAmount)}</strong>
            </Descriptions.Item>
          </Descriptions>

          {/* Payment History */}
          {booking.payments && booking.payments.length > 0 && (
            <div style={{ marginTop: 12, paddingTop: 12, borderTop: '1px dashed #e8e8e8' }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: '#1677ff', marginBottom: 8 }}>
                Lịch sử thanh toán
              </div>
              {booking.payments.map((payment, idx) => (
                <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '8px 0', fontSize: 13 }}>
                  <Tag color={PAYMENT_STATUS_COLORS[payment.status as EPaymentStatus] || 'default'}>
                    {PAYMENT_STATUS_LABELS[payment.status as EPaymentStatus] || payment.status}
                  </Tag>
                  <span style={{ color: '#cf1322', fontWeight: 600, minWidth: 100 }}>
                    {formatVND(payment.amount)}
                  </span>
                  <span style={{ color: '#666', minWidth: 80 }}>
                    {PAYMENT_TYPE_LABELS[payment.type as EPaymentType] || payment.type}
                  </span>
                  <span style={{ color: '#666', minWidth: 90 }}>
                    {PAYMENT_METHOD_LABELS[payment.method as EPaymentMethod] || payment.method}
                  </span>
                  <span style={{ color: '#999', fontSize: 11 }}>
                    {dayjs(payment.createdAt).format('DD/MM/YYYY HH:mm')}
                  </span>
                  {payment.note && (
                    <span style={{ color: '#999', fontSize: 11, fontStyle: 'italic' }}>
                      {payment.note}
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* 5. VAT & HÓA ĐƠN */}
        <Card size="small" title={<Space><FileTextOutlined/><span>VAT & Hóa đơn GTGT</span></Space>}>
          <Descriptions size="small" column={2} bordered>
            <Descriptions.Item label="Giá gồm VAT">
              {booking.isVatIncluded ? <Tag color="green">Đã gồm VAT</Tag> : <Tag>Chưa gồm VAT</Tag>}
            </Descriptions.Item>
            <Descriptions.Item label="Lấy hóa đơn GTGT">
              {booking.requireInvoice ? <Tag color="blue">Có lấy hóa đơn</Tag> : <Tag>Không lấy hóa đơn</Tag>}
            </Descriptions.Item>
            {booking.requireInvoice && (
              <>
                <Descriptions.Item label="Thông tin xuất HĐ" span={2}>
                  {booking.invoiceInfo || '—'}
                </Descriptions.Item>
                <Descriptions.Item label="Mã HĐ VAT đã xuất" span={2}>
                  <strong>{booking.vatInvoiceCode || 'Chưa xuất'}</strong>
                </Descriptions.Item>
              </>
            )}
          </Descriptions>
        </Card>
      </div>

      {/* Payment Modal */}
      <PaymentModal
        open={paymentModalOpen}
        booking={booking}
        onClose={handlePaymentClose}
        onSuccess={handlePaymentSuccess}
      />
    </Modal>
  )
}

export default BookingDetailModal
