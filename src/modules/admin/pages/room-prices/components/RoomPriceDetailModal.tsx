import { FC } from 'react'
import { Modal, Tag } from 'antd'
import {
  ApartmentOutlined,
  CalendarOutlined,
  DollarOutlined,
  SafetyCertificateOutlined,
  TagsOutlined
} from '@ant-design/icons'
import {
  formatPrice,
  priceStatusColor,
  priceStatusLabel,
  priceTypeColor,
  priceTypeLabel
} from '../constants/room-price.constants'
import { IRoomPrice } from '../types/room-price.types'

interface RoomPriceDetailModalProps {
  open: boolean
  item: IRoomPrice | null
  onClose: () => void
}

const InfoRow: FC<{ label: string; value: React.ReactNode; icon?: React.ReactNode }> = ({
  label, value, icon
}) => (
  <div
    style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '9px 0',
      borderBottom: '1px solid #f4f4f4',
      gap: 12
    }}
  >
    <span
      style={{
        fontSize: 12,
        color: '#aaa',
        fontWeight: 500,
        display: 'flex',
        alignItems: 'center',
        gap: 5,
        flexShrink: 0
      }}
    >
      {icon && <span style={{ color: '#1677ff', fontSize: 13 }}>{icon}</span>}
      {label}
    </span>
    <span style={{ fontSize: 13, color: '#222', fontWeight: 500, textAlign: 'right' }}>{value}</span>
  </div>
)

const RoomPriceDetailModal: FC<RoomPriceDetailModalProps> = ({ open, item, onClose }) => {
  const nights = item
    ? Math.ceil(
      (new Date(item.endDate).setHours(0, 0, 0, 0) -
          new Date(item.startDate).setHours(0, 0, 0, 0)) /
          (1000 * 60 * 60 * 24)
    )
    : 0

  return (
    <Modal
      open={open}
      title={
        item
          ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, paddingRight: 8 }}>
              <div>
                <div style={{ fontSize: 16, fontWeight: 700, lineHeight: '22px' }}>{item.name}</div>
                <div style={{ fontSize: 12, color: '#888', fontWeight: 400, marginTop: 1 }}>
                  {new Date(item.startDate).toLocaleDateString('vi-VN')}
                  <span style={{ margin: '0 5px' }}>→</span>
                  {new Date(item.endDate).toLocaleDateString('vi-VN')}
                  <span style={{ margin: '0 6px', color: '#ddd' }}>·</span>
                  {nights} ngày
                </div>
              </div>
              <div style={{ marginLeft: 'auto', marginRight: 32, display: 'flex', gap: 6, alignItems: 'center', flexShrink: 0 }}>
                <Tag color={priceTypeColor(item.priceType)} style={{ borderRadius: 20, fontWeight: 600, margin: 0 }}>
                  {priceTypeLabel(item.priceType)}
                </Tag>
                <Tag color={priceStatusColor(item.status)} style={{ borderRadius: 20, fontWeight: 600, margin: 0 }}>
                  {priceStatusLabel(item.status)}
                </Tag>
              </div>
            </div>
            )
          : 'Chi tiết bảng giá'
      }
      width={520}
      footer={null}
      onCancel={onClose}
    >
      {item && (
        <div style={{ paddingTop: 4 }}>
          {/* Price highlight card */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              background: '#f6ffed',
              border: '1px solid #b7eb8f',
              borderRadius: 10,
              padding: '14px 18px',
              marginBottom: 16
            }}
          >
            <div>
              <div style={{ fontSize: 11, color: '#aaa', marginBottom: 4 }}>Đơn giá / đêm</div>
              <div style={{ fontSize: 24, fontWeight: 800, color: '#389e0d', letterSpacing: -0.5 }}>
                {formatPrice(item.price)}
              </div>
            </div>
          </div>

          {/* Info rows */}
          <InfoRow icon={<ApartmentOutlined/>} label="Hạng phòng" value={<Tag color="geekblue" style={{ margin: 0 }}>{item.roomTypeName || item.roomTypeId}</Tag>}/>
          <InfoRow icon={<DollarOutlined/>} label="Đơn giá" value={<span style={{ fontWeight: 700, color: '#389e0d' }}>{formatPrice(item.price)}</span>}/>
          <InfoRow icon={<TagsOutlined/>} label="Loại giá" value={<Tag color={priceTypeColor(item.priceType)} style={{ margin: 0 }}>{priceTypeLabel(item.priceType)}</Tag>}/>
          <InfoRow icon={<SafetyCertificateOutlined/>} label="Trạng thái" value={<Tag color={priceStatusColor(item.status)} style={{ margin: 0 }}>{priceStatusLabel(item.status)}</Tag>}/>
          <InfoRow icon={<CalendarOutlined/>} label="Ngày tạo" value={new Date(item.createdAt).toLocaleString('vi-VN')}/>
          {item.updatedAt && (
            <InfoRow icon={<CalendarOutlined/>} label="Cập nhật lần cuối" value={new Date(item.updatedAt).toLocaleString('vi-VN')}/>
          )}
        </div>
      )}
    </Modal>
  )
}

export default RoomPriceDetailModal
