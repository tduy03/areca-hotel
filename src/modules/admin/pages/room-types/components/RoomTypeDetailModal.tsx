import { FC } from 'react'
import { Image, Modal, Tag } from 'antd'
import {
  ApartmentOutlined,
  ColumnHeightOutlined,
  ExpandOutlined,
  HomeOutlined,
  PictureOutlined,
  RadiusSettingOutlined,
  SafetyCertificateOutlined,
  TeamOutlined,
  ThunderboltOutlined
} from '@ant-design/icons'
import { formatImage } from 'src/utils/helpers.utils'
import { roomStatusColor } from '../constants/room-type.constants'
import { IRoomType } from '../types/room-type.types'
import VR360Viewer from './VR360Viewer'

interface RoomTypeDetailModalProps {
  open: boolean
  item: IRoomType | null
  onClose: () => void
}

const Section: FC<{ title: string; icon: React.ReactNode; children: React.ReactNode }> = ({
  title, icon, children
}) => (
  <div style={{ marginBottom: 20 }}>
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 6,
        fontSize: 11,
        fontWeight: 700,
        color: '#1677ff',
        textTransform: 'uppercase',
        letterSpacing: 0.6,
        marginBottom: 10,
        paddingBottom: 6,
        borderBottom: '1px solid #e8f0fe'
      }}
    >
      {icon} {title}
    </div>
    {children}
  </div>
)

const StatCard: FC<{ label: string; value: React.ReactNode; icon: React.ReactNode }> = ({
  label, value, icon
}) => (
  <div
    style={{
      background: '#f8fafd',
      border: '1px solid #edf2fb',
      borderRadius: 8,
      padding: '10px 12px',
      display: 'flex',
      alignItems: 'center',
      gap: 10
    }}
  >
    <span
      style={{
        width: 32,
        height: 32,
        borderRadius: 8,
        background: '#e8f0fe',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: '#1677ff',
        fontSize: 14,
        flexShrink: 0
      }}
    >
      {icon}
    </span>
    <div>
      <div style={{ fontSize: 10, color: '#aaa', fontWeight: 500 }}>{label}</div>
      <div style={{ fontSize: 13, fontWeight: 700, color: '#222', marginTop: 1 }}>{value}</div>
    </div>
  </div>
)

const RoomTypeDetailModal: FC<RoomTypeDetailModalProps> = ({ open, item, onClose }) => {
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
                  Mã: <span style={{ fontFamily: 'monospace', color: '#1677ff', fontWeight: 600 }}>{item.code}</span>
                </div>
              </div>
              <div style={{ marginLeft: 'auto', marginRight: 32, display: 'flex', gap: 6, flexShrink: 0 }}>
                <Tag color={roomStatusColor(item.status)} style={{ borderRadius: 20, fontWeight: 600 }}>
                  {item.status === 'ACTIVE' ? 'Hoạt động' : 'Ngừng'}
                </Tag>
                <Tag color={item.roomCount > 0 ? 'green' : 'default'} style={{ borderRadius: 20, fontWeight: 600 }}>
                  {item.roomCount} phòng
                </Tag>
              </div>
            </div>
            )
          : 'Chi tiết hạng phòng'
      }
      width={720}
      footer={null}
      onCancel={onClose}
    >
      {item && (
        <div style={{ paddingTop: 4 }}>
          {/* Images */}
          <Section title="Hình ảnh" icon={<PictureOutlined/>}>
            {(item.images || []).length > 0
              ? (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  <Image.PreviewGroup>
                    {(item.images || []).map((img) => (
                      <Image
                        key={img.id || img.imageUrl}
                        src={formatImage(img.imageUrl)}
                        width={96}
                        height={72}
                        style={{ objectFit: 'cover', borderRadius: 7, border: '1px solid #eee' }}
                      />
                    ))}
                  </Image.PreviewGroup>
                </div>
                )
              : (
                <div
                  style={{
                    textAlign: 'center',
                    padding: '16px 0',
                    color: '#ccc',
                    fontSize: 13,
                    background: '#fafafa',
                    borderRadius: 8,
                    border: '1px dashed #e8e8e8'
                  }}
                >
                  <PictureOutlined style={{ fontSize: 22, display: 'block', margin: '0 auto 5px' }}/>
                  Chưa có hình ảnh
                </div>
                )}
          </Section>

          {/* Stats */}
          <Section title="Thông số" icon={<ApartmentOutlined/>}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
              <StatCard label="Diện tích" value={item.area ? `${item.area} m²` : '—'} icon={<ExpandOutlined/>}/>
              <StatCard label="Số giường" value={item.beds ? `${item.beds} giường` : '—'} icon={<HomeOutlined/>}/>
              <StatCard label="Loại giường" value={item.bedType || '—'} icon={<HomeOutlined/>}/>
              <StatCard label="Phòng ngủ" value={item.bedrooms ?? '—'} icon={<HomeOutlined/>}/>
              <StatCard label="Phòng tắm" value={item.bathrooms ?? '—'} icon={<ColumnHeightOutlined/>}/>
              <StatCard label="Giường phụ" value={item.extraBeds ?? 0} icon={<HomeOutlined/>}/>
              <StatCard label="Sức chứa" value={`${item.maxAdults ?? 0} NL · ${item.maxChildren ?? 0} TE`} icon={<TeamOutlined/>}/>
              <StatCard label="View phòng" value={item.viewType || '—'} icon={<ExpandOutlined/>}/>
            </div>
          </Section>

          {/* Amenities */}
          <Section title="Tiện nghi" icon={<ThunderboltOutlined/>}>
            {(item.amenities || []).length > 0
              ? (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {(item.amenities || []).map((a) => (
                    <Tag key={a.id} color="geekblue" style={{ borderRadius: 20, padding: '2px 10px', fontSize: 12 }}>
                      {a.name}
                    </Tag>
                  ))}
                </div>
                )
              : <span style={{ color: '#ccc', fontSize: 13 }}>Chưa có tiện nghi</span>}
          </Section>

          {/* VR360 */}
          {item.vr360Url && item.vr360Url.split('\n').map((u) => u.trim()).some(Boolean) && (
            <Section title="Tham quan VR360" icon={<RadiusSettingOutlined/>}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {item.vr360Url.split('\n').map((u) => u.trim()).filter(Boolean).map((url, i) => (
                  <VR360Viewer key={i} url={url} index={i + 1} height={260}/>
                ))}
              </div>
            </Section>
          )}

          {/* Description */}
          {item.description && (
            <Section title="Mô tả" icon={<SafetyCertificateOutlined/>}>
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
                {item.description}
              </div>
            </Section>
          )}
        </div>
      )}
    </Modal>
  )
}

export default RoomTypeDetailModal
