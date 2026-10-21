import { FC } from 'react'
import { Modal, Tag } from 'antd'
import {
  ApartmentOutlined,
  FileTextOutlined,
  NumberOutlined
} from '@ant-design/icons'
import { roomStatusColor, roomStatusLabel } from '../constants/room.constants'
import { IRoom } from '../types/room.types'

interface RoomDetailModalProps {
  open: boolean
  item: IRoom | null
  onClose: () => void
}

const SectionTitle: FC<{ icon?: React.ReactNode; label: string }> = ({ icon, label }) => (
  <div
    style={{
      display: 'flex',
      alignItems: 'center',
      gap: 6,
      fontSize: 11,
      fontWeight: 700,
      color: '#1677ff',
      textTransform: 'uppercase',
      letterSpacing: 0.7,
      marginBottom: 10,
      paddingBottom: 6,
      borderBottom: '1px solid #e8f0fe'
    }}
  >
    {icon} {label}
  </div>
)

const InfoRow: FC<{ label: string; value: React.ReactNode }> = ({ label, value }) => (
  <div
    style={{
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: '8px 0',
      borderBottom: '1px solid #f4f4f4',
      gap: 12
    }}
  >
    <span style={{ fontSize: 12, color: '#999', fontWeight: 500, flexShrink: 0 }}>{label}</span>
    <span style={{ fontSize: 13, color: '#222', fontWeight: 500, textAlign: 'right' }}>{value}</span>
  </div>
)

const StatCard: FC<{ label: string; value: React.ReactNode }> = ({ label, value }) => (
  <div
    style={{
      background: '#f8fafd',
      border: '1px solid #edf2fb',
      borderRadius: 8,
      padding: '10px 12px',
      textAlign: 'center',
      minWidth: 0
    }}
  >
    <div style={{ fontSize: 15, fontWeight: 800, color: '#1e3a5f', lineHeight: '20px' }}>{value}</div>
    <div style={{ fontSize: 10, color: '#999', marginTop: 3, fontWeight: 500 }}>{label}</div>
  </div>
)

const RoomDetailModal: FC<RoomDetailModalProps> = ({ open, item, onClose }) => {
  const rt = item?.roomType

  return (
    <Modal
      open={open}
      title={
        item
          ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, paddingRight: 8 }}>
              <div>
                <div style={{ fontSize: 16, fontWeight: 700, lineHeight: '22px' }}>
                  Phòng {item.roomNumber}
                </div>
                <div style={{ fontSize: 12, color: '#888', fontWeight: 400, marginTop: 1 }}>
                  {[rt?.name, item.floor ? `Tầng ${item.floor}` : null].filter(Boolean).join(' · ')}
                </div>
              </div>
              <Tag
                color={roomStatusColor(item.status)}
                style={{ marginLeft: 'auto', marginRight: 32, borderRadius: 20, fontWeight: 600 }}
              >
                {roomStatusLabel(item.status)}
              </Tag>
            </div>
            )
          : 'Chi tiết phòng'
      }
      width={560}
      footer={null}
      onCancel={onClose}
    >
      {item && (
        <div style={{ paddingTop: 4 }}>

          {/* ── Thông tin phòng ── */}
          <div style={{ marginBottom: 20 }}>
            <SectionTitle icon={<NumberOutlined/>} label="Thông tin phòng"/>
            <InfoRow label="Số phòng" value={<Tag color="cyan" style={{ margin: 0 }}>{item.roomNumber}</Tag>}/>
            <InfoRow label="Tên phòng" value={item.roomName || '—'}/>
            <InfoRow label="Tầng" value={item.floor || '—'}/>
            {rt && (
              <InfoRow
                label="Hạng phòng"
                value={<Tag color="geekblue" style={{ margin: 0 }}>{rt.name}</Tag>}
              />
            )}
            <InfoRow
              label="Trạng thái"
              value={
                <Tag color={roomStatusColor(item.status)} style={{ margin: 0 }}>
                  {roomStatusLabel(item.status)}
                </Tag>
              }
            />
          </div>

          {/* ── Thông số hạng phòng ── */}
          {rt && (
            <div style={{ marginBottom: 20 }}>
              <SectionTitle icon={<ApartmentOutlined/>} label="Thông số hạng phòng"/>

              {/* Row 1: diện tích, phòng ngủ, phòng tắm */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginBottom: 8 }}>
                <StatCard label="Diện tích" value={rt.area ? `${rt.area} m²` : '—'}/>
                <StatCard label="Phòng ngủ" value={rt.bedrooms ?? '—'}/>
                <StatCard label="Phòng tắm" value={rt.bathrooms ?? '—'}/>
              </div>

              {/* Row 2: giường, người lớn, trẻ em */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginBottom: 10 }}>
                <StatCard label="Số giường" value={rt.beds ?? '—'}/>
                <StatCard label="Người lớn" value={rt.maxAdults ?? '—'}/>
                <StatCard label="Trẻ em" value={rt.maxChildren ?? '—'}/>
              </div>

              {/* Extra beds inline */}
              {rt.extraBeds != null && rt.extraBeds > 0 && (
                <div style={{ fontSize: 12, color: '#666', paddingLeft: 2 }}>
                  Giường phụ: <strong>{rt.extraBeds}</strong>
                </div>
              )}
            </div>
          )}

          {/* ── Ghi chú ── */}
          <div>
            <SectionTitle icon={<FileTextOutlined/>} label="Ghi chú"/>
            {item.note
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
                  {item.note}
                </div>
                )
              : (
                <div
                  style={{
                    fontSize: 13,
                    color: '#bbb',
                    fontStyle: 'italic',
                    background: '#fafafa',
                    borderRadius: 8,
                    padding: '10px 14px',
                    border: '1px dashed #eee'
                  }}
                >
                  Chưa có ghi chú
                </div>
                )}
          </div>
        </div>
      )}
    </Modal>
  )
}

export default RoomDetailModal
