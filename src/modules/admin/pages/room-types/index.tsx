import { useState } from 'react'
import { Button, Input, Select } from 'antd'
import { notify } from 'src/utils/notify.util'
import { ENotify } from 'src/constants/enum'
import { PlusOutlined, SearchOutlined } from '@ant-design/icons'
import { useSelector } from 'react-redux'
import { getProfile } from 'src/store/selectors'
import { useRoomTypes } from './hooks/useRoomTypes'
import { useRoomTypeCrud } from './hooks/useRoomTypeCrud'
import RoomTypeTable from './components/RoomTypeTable'
import RoomTypeDetailModal from './components/RoomTypeDetailModal'
import RoomTypeCreatePage from './page/RoomTypeCreatePage'
import RoomTypeEditPage from './page/RoomTypeEditPage'
import AmenitySection from './page/AmenitySection'
import AdditionalServicesSection from './page/AdditionalServicesSection'
import { ROOM_TYPE_STATUS_OPTIONS } from './constants/room-type.constants'
import { IRoomType } from './types/room-type.types'
import { Tabs, ETabSize } from 'src/components/tabs'
import { audit } from '../../utils/audit'

type RoomTypePageView = 'list' | 'create' | 'edit'

const RoomTypes = () => {
  const [activeTab, setActiveTab] = useState('room-types')
  const [view, setView] = useState<RoomTypePageView>('list')
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const [detailModalOpen, setDetailModalOpen] = useState(false)
  const [selectedItem, setSelectedItem] = useState<IRoomType | null>(null)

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
    status,
    hasActiveFilters,
    onSearch,
    onStatusChange,
    onTableChange,
    onResetFilters,
    refetch
  } = useRoomTypes()

  const { deleteRoomType } = useRoomTypeCrud()

  const handleOpenCreate = () => {
    setView('create')
  }

  const handleOpenEdit = (item: IRoomType) => {
    setSelectedId(item.id)
    setView('edit')
  }

  const handleViewDetail = (item: IRoomType) => {
    setSelectedItem(item)
    setDetailModalOpen(true)
  }

  const handleDelete = async (item: IRoomType) => {
    try {
      await deleteRoomType(item.id)
      notify({ type: ENotify.SUCCESS, message: `Đã xóa hạng phòng "${item.name}"` })
      audit('Hạng phòng', 'Xóa hạng phòng', item.name)
      refetch()

      if (detailModalOpen && selectedItem?.id === item.id) {
        setDetailModalOpen(false)
        setSelectedItem(null)
      }
    } catch (error: any) {
      notify({
        type: ENotify.ERROR,
        message: error?.response?.data?.message || 'Xóa hạng phòng thất bại'
      })
    }
  }

  const handleBackToList = () => {
    setView('list')
    setSelectedId(null)
    refetch()
  }

  if (view === 'create') {
    return <RoomTypeCreatePage onBack={handleBackToList}/>
  }

  if (view === 'edit' && selectedId) {
    return <RoomTypeEditPage roomTypeId={selectedId} onBack={handleBackToList}/>
  }

  return (
    <>
      <div className="page-heading">
        <div>
          <h1>Quản lý hạng phòng</h1>
        </div>
        <div className="page-heading-stats">
          <span className="resort-badge-pill">
            Tổng hạng phòng: <strong>{total}</strong>
          </span>
        </div>
      </div>

      <div style={{ marginBottom: 16 }}>
        <Tabs
          size={ETabSize.MIDDLE}
          activeKey={activeTab}
          onChange={setActiveTab}
          items={[
            {
              key: 'room-types',
              label: 'Hạng phòng'
            },
            {
              key: 'amenities',
              label: 'Tiện nghi',
              isAccess: can('AMENITIES_VIEW')
            },
            {
              key: 'additional-services',
              label: 'Dịch vụ bổ sung'
            }
          ]}
        />
      </div>

      {activeTab === 'amenities'
        ? (
          <AmenitySection
            canCreate={can('AMENITIES_CREATE')}
            canUpdate={can('AMENITIES_UPDATE')}
            canDelete={can('AMENITIES_DELETE')}
          />
          )
        : activeTab === 'additional-services'
          ? (
            <AdditionalServicesSection
              canCreate={can('AMENITIES_CREATE')}
              canUpdate={can('AMENITIES_UPDATE')}
              canDelete={can('AMENITIES_DELETE')}
            />
            )
          : (
            <>
              <div className="toolbar">
                <Input
                  placeholder="Tìm kiếm mã, tên hạng phòng..."
                  prefix={<SearchOutlined/>}
                  value={keyword}
                  onChange={(e) => onSearch(e.target.value)}
                  allowClear
                  style={{ maxWidth: 320 }}
                />

                <Select
                  placeholder="Tất cả trạng thái"
                  allowClear
                  value={status}
                  onChange={onStatusChange}
                  style={{ minWidth: 160 }}
                  options={ROOM_TYPE_STATUS_OPTIONS}
                />

                {hasActiveFilters && (
                  <Button onClick={onResetFilters}>Đặt lại bộ lọc</Button>
                )}

                <Button
                  type="primary"
                  icon={<PlusOutlined/>}
                  disabled={!can('ROOM_TYPES_CREATE')}
                  onClick={handleOpenCreate}
                >
                  Thêm hạng phòng
                </Button>
              </div>

              <section className="panel table-panel">
                <RoomTypeTable
                  items={items}
                  loading={loading}
                  page={page}
                  pageSize={pageSize}
                  total={total}
                  onTableChange={onTableChange}
                  onViewDetail={handleViewDetail}
                  onEdit={handleOpenEdit}
                  onDelete={handleDelete}
                  canUpdate={can('ROOM_TYPES_UPDATE')}
                  canDelete={can('ROOM_TYPES_DELETE')}
                />
              </section>

              <RoomTypeDetailModal
                open={detailModalOpen}
                item={selectedItem}
                onClose={() => {
                  setDetailModalOpen(false)
                  setSelectedItem(null)
                }}
              />
            </>
            )}
    </>
  )
}

export default RoomTypes
