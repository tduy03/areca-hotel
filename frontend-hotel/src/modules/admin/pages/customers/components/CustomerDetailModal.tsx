import { FC, useState } from 'react'
import { Modal, Descriptions, Tag, Button, Space, Typography, Card, Table, Badge, Row, Col } from 'antd'
import {
  UserOutlined,
  MailOutlined,
  PhoneOutlined,
  HomeOutlined,
  IdcardOutlined,
  CalendarOutlined,
  DollarCircleOutlined,
  HistoryOutlined
} from '@ant-design/icons'
import dayjs from 'dayjs'
import { ICustomer, ICustomerBookingSummary } from '../types/customer.types'

const { Text } = Typography

const formatVND = (val?: number) => {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(val || 0)
}

const genderLabel = (gender?: string | null) => {
  switch (gender) {
    case 'MALE': return 'Nam'
    case 'FEMALE': return 'Nữ'
    case 'OTHER': return 'Khác'
    default: return '—'
  }
}

const statusBadge = (status: string) => {
  switch (status) {
    case 'PENDING': return <Badge status="warning" text="Đơn xử lý"/>
    case 'CONFIRMED': return <Badge status="success" text="Đơn xác nhận"/>
    case 'CHECKED_IN': return <Badge status="processing" text="Đang lưu trú"/>
    case 'CHECKED_OUT':
    case 'COMPLETED': return <Badge status="default" text="Hoàn thành"/>
    case 'CANCELLED': return <Badge status="error" text="Đã hủy"/>
    default: return <Badge text={status}/>
  }
}

interface CustomerDetailModalProps {
  open: boolean
  customer: ICustomer | null
  bookings: ICustomerBookingSummary[]
  loadingBookings: boolean
  onClose: () => void
}

const CustomerDetailModal: FC<CustomerDetailModalProps> = ({
  open,
  customer,
  bookings,
  loadingBookings,
  onClose
}) => {
  const [activeTab, setActiveTab] = useState<'info' | 'bookings'>('info')

  if (!customer) return null

  const bookingColumns = [
    {
      title: 'Mã Booking',
      dataIndex: 'bookingCode',
      key: 'bookingCode',
      width: 150,
      render: (v) => <strong>{v}</strong>
    },
    {
      title: 'Hạng phòng / SL',
      key: 'roomInfo',
      width: 180,
      render: (_, r) => (
        <div>
          <Tag color="blue">{r.roomTypeName || 'Chưa xác định'}</Tag>
          <div style={{ fontSize: 12, color: '#595959', marginTop: 2 }}>SL: <strong>{r.roomCount}</strong> phòng</div>
        </div>
      )
    },
    {
      title: 'Nhận - Trả',
      dataIndex: 'checkInDate',
      key: 'dates',
      width: 180,
      render: (_, r) => {
        const inDate = dayjs(r.checkInDate)
        const outDate = dayjs(r.checkOutDate)
        const nights = outDate.diff(inDate, 'day')
        return (
          <div style={{ fontSize: 13 }}>
            <div>{inDate.format('DD/MM/YYYY')} &rarr; {outDate.format('DD/MM/YYYY')}</div>
            <div style={{ fontSize: 11, color: '#8c8c8c' }}>({nights > 0 ? nights : 1} đêm)</div>
          </div>
        )
      }
    },
    {
      title: 'Tài chính',
      key: 'finance',
      width: 200,
      render: (_, r) => (
        <div style={{ fontSize: 12 }}>
          <div>Cần thu: <strong style={{ color: '#cf1322' }}>{formatVND(r.payableAmount)}</strong></div>
          <div style={{ color: '#389e0d' }}>Đã thanh toán: {formatVND(r.deposit)}</div>
          {r.remainingAmount > 0 && (
            <div style={{ color: '#d46b08' }}>Còn lại: {formatVND(r.remainingAmount)}</div>
          )}
        </div>
      )
    },
    {
      title: 'Trạng thái',
      dataIndex: 'status',
      key: 'status',
      width: 130,
      align: 'center' as const,
      render: (status: string) => statusBadge(status)
    },
    {
      title: 'Ngày tạo',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 140,
      align: 'center' as const,
      render: (value: string) => dayjs(value).format('DD/MM/YYYY HH:mm')
    }
  ]

  return (
    <Modal
      open={open}
      title={
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingRight: 24 }}>
          <Space>
            <UserOutlined style={{ color: '#1677ff' }}/>
            <span>Chi tiết khách hàng</span>
          </Space>
        </div>
      }
      width={900}
      style={{ top: 20 }}
      onCancel={onClose}
      footer={[
        <Button key="close" onClick={onClose}>
          Đóng
        </Button>
      ]}
    >
      <div style={{ maxHeight: '75vh', overflowY: 'auto', paddingRight: 8 }}>
        <Card size="small" style={{ marginBottom: 12 }}>
          <Row gutter={16}>
            <Col xs={24} md={8}>
              <Space direction="vertical" style={{ width: '100%', textAlign: 'center' }}>
                <div style={{ fontSize: 48, color: '#e8e8e8', marginTop: 8 }}>
                  {customer.fullName?.charAt(0) || 'K'}
                </div>
                <div style={{ fontSize: 18, fontWeight: 700, color: '#0f291e' }}>
                  {customer.fullName}
                </div>
                {customer.gender && (
                  <Tag color={customer.gender === 'MALE' ? 'blue' : customer.gender === 'FEMALE' ? 'pink' : 'cyan'}>
                    {genderLabel(customer.gender)}
                  </Tag>
                )}
                <div style={{ fontSize: 12, color: '#8c8c8c', marginTop: 8 }}>
                  Khách hàng từ: {dayjs(customer.createdAt).format('DD/MM/YYYY')}
                </div>
              </Space>
            </Col>
            <Col xs={24} md={16}>
              <Descriptions size="small" column={2} bordered>
                <Descriptions.Item label="Email">
                  {customer.email
                    ? (
                      <Space>
                        <MailOutlined/>
                        <a href={`mailto:${customer.email}`}>{customer.email}</a>
                      </Space>
                      )
                    : '—'}
                </Descriptions.Item>
                <Descriptions.Item label="Số điện thoại">
                  {customer.phone
                    ? (
                      <Space>
                        <PhoneOutlined/>
                        <a href={`tel:${customer.phone}`}>{customer.phone}</a>
                      </Space>
                      )
                    : '—'}
                </Descriptions.Item>
                <Descriptions.Item label="Địa chỉ">
                  {customer.address
                    ? (
                      <Space>
                        <HomeOutlined/>
                        <span>{customer.address}</span>
                      </Space>
                      )
                    : '—'}
                </Descriptions.Item>
                <Descriptions.Item label="CCCD/CMND">
                  {customer.idCard
                    ? (
                      <Space>
                        <IdcardOutlined/>
                        <strong>{customer.idCard}</strong>
                      </Space>
                      )
                    : '—'}
                </Descriptions.Item>
                <Descriptions.Item label="Ngày sinh">
                  {customer.dateOfBirth ? dayjs(customer.dateOfBirth).format('DD/MM/YYYY') : '—'}
                </Descriptions.Item>
                <Descriptions.Item label="Tổng chi tiêu">
                  <Space>
                    <DollarCircleOutlined style={{ color: '#cf1322' }}/>
                    <strong style={{ color: '#cf1322', fontSize: 16 }}>{formatVND(customer.totalSpent)}</strong>
                  </Space>
                </Descriptions.Item>
                <Descriptions.Item label="Số lần đặt phòng">
                  <Space>
                    <HistoryOutlined style={{ color: '#1677ff' }}/>
                    <strong style={{ color: '#1677ff', fontSize: 16 }}>{customer.bookingCount}</strong>
                  </Space>
                </Descriptions.Item>
                <Descriptions.Item label="Lần cuối đặt" span={2}>
                  {customer.lastBookingAt
                    ? (
                      <Space>
                        <CalendarOutlined/>
                        <strong>{dayjs(customer.lastBookingAt).format('DD/MM/YYYY HH:mm')}</strong>
                      </Space>
                      )
                    : 'Chưa từng đặt'}
                </Descriptions.Item>
                <Descriptions.Item label="Ghi chú" span={2}>
                  {customer.note
                    ? (
                      <div
                        style={{
                          fontSize: 13,
                          color: '#444',
                          lineHeight: 1.65,
                          background: '#f9f9f9',
                          borderRadius: 8,
                          padding: '10px 14px',
                          border: '1px solid #eee'
                        }}
                      >
                        {customer.note}
                      </div>
                      )
                    : (
                      <Text type="secondary">Chưa có ghi chú</Text>
                      )}
                </Descriptions.Item>
              </Descriptions>
            </Col>
          </Row>
        </Card>

        <Card size="small">
          <div style={{ marginBottom: 12 }}>
            <Space>
              <Space>
                <Button
                  type={activeTab === 'info' ? 'primary' : 'default'}
                  onClick={() => setActiveTab('info')}
                >
                  Thông tin chung
                </Button>
                <Button
                  type={activeTab === 'bookings' ? 'primary' : 'default'}
                  onClick={() => setActiveTab('bookings')}
                >
                  <Space>
                    <HistoryOutlined/>
                    <span>Lịch sử đặt phòng ({customer.bookingCount})</span>
                  </Space>
                </Button>
              </Space>
            </Space>
          </div>

          {activeTab === 'bookings' && (
            <Table
              rowKey="id"
              columns={bookingColumns}
              dataSource={bookings}
              loading={loadingBookings}
              pagination={{
                pageSize: 10,
                showSizeChanger: true,
                pageSizeOptions: ['10', '20', '50'],
                showTotal: (total) => `Tổng cộng ${total} đơn đặt phòng`
              }}
              scroll={{ x: 1000 }}
            />
          )}
        </Card>
      </div>
    </Modal>
  )
}

export default CustomerDetailModal
