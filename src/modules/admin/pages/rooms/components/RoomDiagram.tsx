import { FC, useMemo } from 'react'
import { Button, Empty, Popconfirm, Space, Tag, Tooltip } from 'antd'
import { DeleteOutlined, EditOutlined, EyeOutlined, HomeOutlined } from '@ant-design/icons'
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

/** Thứ tự tầng: Tầng trệt trước, sau đó Tầng 1, 2, 3..., cuối cùng là các giá trị khác */
const floorSortWeight = (floor: string) => {
  const f = (floor || '').toLowerCase()
  if (f.includes('trệt')) return -1
  const m = f.match(/\d+/)
  if (m) return Number(m[0])
  return 999
}

interface RoomDiagramProps {
  items: IRoom[]
  loading: boolean
  onViewDetail: (item: IRoom) => void
  onEdit: (item: IRoom) => void
  onDelete: (item: IRoom) => void
  canUpdate: boolean
  canDelete: boolean
}

interface IFloorGroup {
  key: string
  title: string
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
  const floors = useMemo<IFloorGroup[]>(() => {
    const map = new Map<string, IFloorGroup>()
    items.forEach((room) => {
      const key = room.floor?.trim() || 'Chưa xếp tầng'
      if (!map.has(key)) {
        map.set(key, { key, title: key, rooms: [] })
      }
      map.get(key)?.rooms.push(room)
    })
    return Array.from(map.values())
      .map((g) => ({ ...g, rooms: [...g.rooms].sort(sortRoomNumber) }))
      .sort((a, b) =>
        floorSortWeight(a.title) - floorSortWeight(b.title) || a.title.localeCompare(b.title, 'vi-VN'))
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

      {floors.map((floor) => {
        // Chia phòng thành 2 dãy (trên/dưới hành lang) như mặt bằng tầng khách sạn
        const mid = Math.max(1, Math.ceil(floor.rooms.length / 2))
        const topRow = floor.rooms.slice(0, mid)
        const bottomRow = floor.rooms.slice(mid)
        const gridStyle = {
          display: 'grid',
          gridTemplateColumns: `repeat(${mid}, minmax(96px, 1fr))`,
          gap: 10
        }

        return (
          <section key={floor.key} className="panel" style={{ padding: 16, marginBottom: 16 }}>
            <div style={{ display: 'flex', gap: 16, alignItems: 'stretch' }}>
              {/* Trục thang máy / nhãn tầng */}
              <div
                style={{
                  width: 72,
                  borderRadius: 12,
                  background: 'linear-gradient(180deg, #173D2D 0%, #2F6B4F 100%)',
                  color: '#fff',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 8,
                  padding: '16px 6px',
                  flexShrink: 0
                }}
              >
                <HomeOutlined style={{ fontSize: 20 }}/>
                <div
                  style={{
                    writingMode: 'vertical-rl',
                    fontWeight: 700,
                    fontSize: 14,
                    letterSpacing: 3,
                    whiteSpace: 'nowrap'
                  }}
                >
                  {floor.title.toUpperCase()}
                </div>
                <div style={{ fontSize: 11, opacity: 0.85 }}>{floor.rooms.length} phòng</div>
              </div>

              {/* Mặt bằng tầng */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 12 }}>
                  <div style={{ fontSize: 15, fontWeight: 700, color: '#0f291e', marginRight: 'auto' }}>
                    Mặt bằng {floor.title}
                  </div>
                  <Space wrap size={[0, 6]}>
                    {STATUS_ORDER
                      .map((st) => ({
                        status: st,
                        count: floor.rooms.filter((r) => r.status === st).length
                      }))
                      .filter((c) => c.count > 0)
                      .map((c) => (
                        <Tag key={c.status} color={roomStatusColor(c.status)}>
                          {roomStatusLabel(c.status)}: {c.count}
                        </Tag>
                      ))}
                  </Space>
                </div>

                {/* Dãy phòng phía trên hành lang */}
                <div style={gridStyle}>
                  {topRow.map((room) => (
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

                {/* Hành lang giữa 2 dãy phòng */}
                <div
                  style={{
                    margin: '12px 0',
                    padding: '7px 0',
                    borderRadius: 6,
                    background: 'repeating-linear-gradient(90deg, #f5f5f5 0 14px, #ececec 14px 28px)',
                    border: '1px dashed #d9d9d9',
                    textAlign: 'center',
                    fontSize: 11,
                    fontWeight: 600,
                    letterSpacing: 6,
                    color: '#8c8c8c'
                  }}
                >
                  HÀNH LANG
                </div>

                {/* Dãy phòng phía dưới hành lang */}
                {bottomRow.length > 0 && (
                  <div style={gridStyle}>
                    {bottomRow.map((room) => (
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
                )}
              </div>
            </div>
          </section>
        )
      })}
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
      <div
        style={{
          fontSize: 11,
          color: '#8c8c8c',
          marginTop: 1,
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis'
        }}
      >
        {room.roomType?.name || '—'}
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
