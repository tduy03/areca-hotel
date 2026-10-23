import { FC, useMemo } from 'react'
import { Button, Empty, Popconfirm, Space, Tag, Tooltip } from 'antd'
import { DeleteOutlined, EditOutlined, EyeOutlined } from '@ant-design/icons'
import { IRoom, TRoomStatus } from '../types/room.types'
import { roomStatusColor, roomStatusLabel } from '../constants/room.constants'

/** Màu nền thẻ phòng theo trạng thái (màu pastel đồng bộ bảng màu Tag) */
const tileColors: Record<string, { bg: string; border: string; num: string }> = {
  AVAILABLE: { bg: '#f6ffed', border: '#b7eb8f', num: '#389e0d' },
  OCCUPIED: { bg: '#fff1f0', border: '#ffa39e', num: '#cf1322' },
  RESERVED: { bg: '#fff7e6', border: '#ffd591', num: '#d46b08' },
  MAINTENANCE: { bg: '#f9f0ff', border: '#d3adf7', num: '#722ed1' },
  BLOCKED: { bg: '#fafafa', border: '#d9d9d9', num: '#595959' }
}

const tileColorOf = (status?: string) =>
  tileColors[status || ''] || tileColors.BLOCKED

const sortRoomNumber = (a: IRoom, b: IRoom) =>
  String(a.roomNumber || '').localeCompare(String(b.roomNumber || ''), 'vi-VN', { numeric: true })

const STATUS_ORDER: TRoomStatus[] = ['AVAILABLE', 'RESERVED', 'OCCUPIED', 'MAINTENANCE', 'BLOCKED']

interface RoomDiagramProps {
  items: IRoom[]
  loading: boolean
  onViewDetail: (item: IRoom) => void
  onEdit: (item: IRoom) => void
  onDelete: (item: IRoom) => void
  canUpdate: boolean
  canDelete: boolean
}

interface IRoomTypeGroup {
  key: string
  title: string
  code?: string | null
  rooms: IRoom[]
}

const RoomDiagram: FC<RoomDiagramProps> = ({
  items,
  loading,
  onViewDetail,
  onEdit,
  onDelete,
  canUpdate,
  canDelete
}) => {
  const groups = useMemo<IRoomTypeGroup[]>(() => {
    const map = new Map<string, IRoomTypeGroup>()
    items.forEach((room) => {
      const key = room.roomTypeId ? `type-${room.roomTypeId}` : 'no-type'
      if (!map.has(key)) {
        map.set(key, {
          key,
          title: room.roomType?.name || 'Chưa phân hạng',
          code: room.roomType?.code,
          rooms: []
        })
      }
      map.get(key)?.rooms.push(room)
    })
    return Array.from(map.values())
      .map((g) => ({ ...g, rooms: [...g.rooms].sort(sortRoomNumber) }))
      .sort((a, b) => a.title.localeCompare(b.title, 'vi-VN'))
  }, [items])

  const statusCount = useMemo(() => {
    const counts: Record<string, number> = {}
    items.forEach((room) => {
      const key = room.status || 'UNKNOWN'
      counts[key] = (counts[key] || 0) + 1
    })
    return counts
  }, [items])

  if (!loading && items.length === 0) {
    return (
      <section className="panel" style={{ padding: 32 }}>
        <Empty description="Không có phòng nào phù hợp với bộ lọc"/>
      </section>
    )
  }

  return (
    <div>
      {/* Legend + tổng */}
      <section className="panel" style={{ padding: '10px 16px', marginBottom: 16 }}>
        <Space wrap size={[8, 8]} style={{ fontSize: 12 }}>
          <span style={{ color: '#8c8c8c', fontWeight: 600 }}>Tổng số: {items.length} phòng</span>
          {STATUS_ORDER
            .filter((st) => (statusCount[st] || 0) > 0)
            .map((st) => (
              <Tag key={st} color={roomStatusColor(st)} style={{ fontSize: 12 }}>
                {roomStatusLabel(st)}: <strong>{statusCount[st]}</strong>
              </Tag>
            ))}
        </Space>
      </section>

      {groups.map((group) => (
        <section key={group.key} className="panel" style={{ padding: 16, marginBottom: 16 }}>
          {/* Header hạng phòng */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              flexWrap: 'wrap',
              paddingBottom: 12,
              marginBottom: 14,
              borderBottom: '1px dashed #e8e8e8'
            }}
          >
            <span
              style={{
                width: 38,
                height: 38,
                borderRadius: 10,
                background: 'linear-gradient(135deg, #1677ff 0%, #0958d9 100%)',
                color: '#fff',
                fontWeight: 800,
                fontSize: 16,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              H
            </span>
            <div style={{ marginRight: 'auto' }}>
              <div style={{ fontSize: 16, fontWeight: 700, color: '#0f291e' }}>
                Hạng phòng: {group.title}
              </div>
              <div style={{ fontSize: 12, color: '#8c8c8c' }}>
                {group.code ? `Mã: ${group.code} · ` : ''}{group.rooms.length} phòng
              </div>
            </div>
            <Space wrap size={[0, 6]}>
              {STATUS_ORDER
                .map((st) => ({
                  status: st,
                  count: group.rooms.filter((r) => r.status === st).length
                }))
                .filter((c) => c.count > 0)
                .map((c) => (
                  <Tag key={c.status} color={roomStatusColor(c.status)}>
                    {roomStatusLabel(c.status)}: {c.count}
                  </Tag>
                ))}
            </Space>
          </div>

          {/* Lưới phòng */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(118px, 1fr))',
              gap: 12
            }}
          >
            {group.rooms.map((room) => (
              <RoomTile
                key={room.id}
                room={room}
                canUpdate={canUpdate}
                canDelete={canDelete}
                onViewDetail={onViewDetail}
                onEdit={onEdit}
                onDelete={onDelete}
              />
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}

interface RoomTileProps {
  room: IRoom
  canUpdate: boolean
  canDelete: boolean
  onViewDetail: (item: IRoom) => void
  onEdit: (item: IRoom) => void
  onDelete: (item: IRoom) => void
}

const RoomTile: FC<RoomTileProps> = ({
  room,
  canUpdate,
  canDelete,
  onViewDetail,
  onEdit,
  onDelete
}) => {
  const tile = tileColorOf(room.status)
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onViewDetail(room)}
      onKeyDown={(e) => {
        if (e.key === 'Enter') onViewDetail(room)
      }}
      style={{
        background: tile.bg,
        border: `1.5px solid ${tile.border}`,
        borderRadius: 12,
        padding: '10px 8px 8px',
        textAlign: 'center',
        cursor: 'pointer',
        transition: 'transform 0.15s ease, box-shadow 0.15s ease'
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = 'translateY(-3px)'
        e.currentTarget.style.boxShadow = '0 6px 14px rgba(0,0,0,0.12)'
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'translateY(0)'
        e.currentTarget.style.boxShadow = 'none'
      }}
    >
      <div style={{ fontSize: 20, fontWeight: 800, color: tile.num, lineHeight: 1.1 }}>
        P{room.roomNumber}
      </div>
      <div
        style={{
          fontSize: 11,
          color: '#595959',
          marginTop: 3,
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis'
        }}
      >
        {room.roomName || '—'}
      </div>
      <div style={{ fontSize: 11, color: '#8c8c8c', marginTop: 1 }}>
        {room.floor || '—'}
      </div>
      <div style={{ marginTop: 6 }}>
        <Tag color={roomStatusColor(room.status)} style={{ fontSize: 10, margin: 0 }}>
          {roomStatusLabel(room.status)}
        </Tag>
      </div>
      <div style={{ marginTop: 6 }} onClick={(e) => e.stopPropagation()}>
        <Space size={2}>
          <Tooltip title="Xem chi tiết">
            <Button
              type="text"
              size="small"
              icon={<EyeOutlined/>}
              onClick={() => onViewDetail(room)}
            />
          </Tooltip>
          {canUpdate && (
            <Tooltip title="Sửa phòng">
              <Button
                type="text"
                size="small"
                icon={<EditOutlined/>}
                onClick={() => onEdit(room)}
              />
            </Tooltip>
          )}
          {canDelete && (
            <Tooltip title="Xóa phòng">
              <Popconfirm
                title={`Xóa phòng ${room.roomNumber}?`}
                okText="Xóa"
                cancelText="Hủy"
                okButtonProps={{ danger: true }}
                onConfirm={() => onDelete(room)}
              >
                <Button type="text" size="small" danger icon={<DeleteOutlined/>}/>
              </Popconfirm>
            </Tooltip>
          )}
        </Space>
      </div>
    </div>
  )
}

export default RoomDiagram
