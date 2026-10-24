import { useEffect, useState } from 'react'
import { Button, Input, Select, Segmented } from 'antd'
import { notify } from 'src/utils/notify.util'
import { ENotify } from 'src/constants/enum'
import { PlusOutlined, SearchOutlined } from '@ant-design/icons'
import { useSelector } from 'react-redux'
import { getProfile } from 'src/store/selectors'
import { useRooms } from './hooks/useRooms'
import { useRoomCrud } from './hooks/useRoomCrud'
import { useRoomTypeOptions } from './hooks/useRoomTypeOptions'
import RoomTable from './components/RoomTable'
import RoomDiagram from './components/RoomDiagram'
import RoomDetailModal from './components/RoomDetailModal'
import RoomCreatePage from './page/RoomCreatePage'
import RoomEditPage from './page/RoomEditPage'
import { ROOM_STATUS_OPTIONS } from './constants/room.constants'
import { IRoom } from './types/room.types'
import { audit } from '../../utils/audit'

type RoomPageView = 'list' | 'create' | 'edit'

type RoomListMode = 'diagram' | 'table'

const Rooms = () => {
  const [view, setView] = useState<RoomPageView>('list')
  const [listMode, setListMode] = useState<RoomListMode>('table')
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const [detailModalOpen, setDetailModalOpen] = useState(false)
  const [selectedItem, setSelectedItem] = useState<IRoom | null>(null)

  const profile = useSelector(getProfile)
  const permissions = profile?.permissions || []
  const isSuperAdmin = profile?.roles?.some((role) => role.code === 'SUPER_ADMIN')
  const can = (permission: string) => Boolean(isSuperAdmin || permissions.includes(permission))

  const {
    items,
    loading,
    page,
    pageSize,
    total,
    keyword,
    roomTypeId,
    floor,
    status,
    hasActiveFilters,
    onSearch,
    onRoomTypeChange,
    onFloorChange,
    onStatusChange,
    onTableChange,
    onResetFilters,
    refetch,
    diagramItems,
    diagramLoading,
    fetchAllForDiagram
  } = useRooms()

  const { deleteRoom } = useRoomCrud()
  const { options: roomTypeOptions, loading: roomTypeLoading } = useRoomTypeOptions()

  const handleOpenCreate = () => {
    setView('create')
  }

  const handleOpenEdit = (item: IRoom) => {
    setSelectedId(item.id)
    setView('edit')
  }

  const handleViewDetail = (item: IRoom) => {
    setSelectedItem(item)
    setDetailModalOpen(true)
  }

  const handleDelete = async (item: IRoom) => {
    try {
      await deleteRoom(item.id)
      notify({ type: ENotify.SUCCESS, message: `Đã xóa phòng "${item.roomNumber}"` })
      audit('Phòng', 'Xóa phòng', item.roomNumber)
      refetch()

      if (detailModalOpen && selectedItem?.id === item.id) {
        setDetailModalOpen(false)
        setSelectedItem(null)
      }
    } catch (error: any) {
      notify({
        type: ENotify.ERROR,
        message: error?.response?.data?.message || 'Xóa phòng thất bại'
      })
    }
  }

  const handleBackToList = () => {
    setView('list')
    setSelectedId(null)
    refetch()
  }

  // Chế độ Sơ đồ: tải TOÀN BỘ phòng (không phụ thuộc phân trang)
  useEffect(() => {
    if (view === 'list' && listMode === 'diagram') {
      fetchAllForDiagram()
    }
  }, [view, listMode, fetchAllForDiagram, refetch])

  if (view === 'create') {
    return <RoomCreatePage onBack={handleBackToList}/>
  }

  if (view === 'edit' && selectedId) {
    return <RoomEditPage roomId={selectedId} onBack={handleBackToList}/>
  }

  return (
    <>
      <div className="page-heading">
        <div>
          <h1>Quản lý phòng</h1>
        </div>
        <div className="page-heading-stats">
          <span className="resort-badge-pill">
            Tổng phòng: <strong>{total}</strong>
          </span>
        </div>
      </div>

      <div className="toolbar">
        <Input
          placeholder="Tìm kiếm số phòng, tên phòng..."
          prefix={<SearchOutlined/>}
          value={keyword}
          onChange={(e) => onSearch(e.target.value)}
          allowClear
          style={{ maxWidth: 320 }}
        />

        <Select
          placeholder="Tất cả hạng phòng"
          allowClear
          value={roomTypeId}
          onChange={onRoomTypeChange}
          style={{ minWidth: 180 }}
          loading={roomTypeLoading}
          options={roomTypeOptions}
        />

        <Select
          placeholder="Tầng"
          allowClear
          value={floor}
          onChange={onFloorChange}
          style={{ minWidth: 130 }}
          options={[
            { label: 'Tầng trệt', value: 'Tầng trệt' },
            { label: 'Tầng 1', value: 'Tầng 1' },
            { label: 'Tầng 2', value: 'Tầng 2' },
            { label: 'Tầng 3', value: 'Tầng 3' },
            { label: 'Tầng 4', value: 'Tầng 4' }
          ]}
        />

        <Select
          placeholder="Tất cả trạng thái"
          allowClear
          value={status}
          onChange={onStatusChange}
          style={{ minWidth: 160 }}
          options={ROOM_STATUS_OPTIONS}
        />

        {hasActiveFilters && (
          <Button onClick={onResetFilters}>Đặt lại bộ lọc</Button>
        )}

        <Segmented
          value={listMode}
          onChange={(value) => setListMode(value as RoomListMode)}
          options={[
            { label: 'Hiện trạng phòng', value: 'table' },
            { label: 'Sơ đồ phòng', value: 'diagram' }
          ]}
        />

        <Button
          type="primary"
          icon={<PlusOutlined/>}
          disabled={!can('ROOMS_CREATE')}
          onClick={handleOpenCreate}
        >
          Thêm phòng
        </Button>
      </div>

      {listMode === 'diagram' && (
        <section className="panel">
          <RoomDiagram
            items={diagramItems}
            loading={diagramLoading || loading}
            onViewDetail={handleViewDetail}
            onEdit={handleOpenEdit}
            onDelete={handleDelete}
            canUpdate={can('ROOMS_UPDATE')}
            canDelete={can('ROOMS_DELETE')}
          />
        </section>
      )}

      {listMode === 'table' && (
        <section className="panel table-panel">
          <RoomTable
            items={items}
            loading={loading}
            page={page}
            pageSize={pageSize}
            total={total}
            onTableChange={onTableChange}
            onViewDetail={handleViewDetail}
            onEdit={handleOpenEdit}
            onDelete={handleDelete}
            canUpdate={can('ROOMS_UPDATE')}
            canDelete={can('ROOMS_DELETE')}
          />
        </section>
      )}

      <RoomDetailModal
        open={detailModalOpen}
        item={selectedItem}
        onClose={() => {
          setDetailModalOpen(false)
          setSelectedItem(null)
        }}
      />
    </>
  )
}

export default Rooms
