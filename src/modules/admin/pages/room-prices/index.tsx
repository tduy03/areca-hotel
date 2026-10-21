import { useState } from 'react'
import { Button, Select } from 'antd'
import { notify } from 'src/utils/notify.util'
import { ENotify } from 'src/constants/enum'
import { PlusOutlined } from '@ant-design/icons'
import { useSelector } from 'react-redux'
import { getProfile } from 'src/store/selectors'
import dayjs from 'dayjs'
import { useRoomPrices } from './hooks/useRoomPrices'
import { useRoomPriceCrud } from './hooks/useRoomPriceCrud'
import { useRoomTypeOptions } from '../rooms/hooks/useRoomTypeOptions'
import RoomPriceTable from './components/RoomPriceTable'
import RoomPriceDetailModal from './components/RoomPriceDetailModal'
import RoomPriceCreatePage from './page/RoomPriceCreatePage'
import RoomPriceEditPage from './page/RoomPriceEditPage'
import RoomPriceCalendar from './components/RoomPriceCalendar'
import PriceRangeModal from './components/PriceRangeModal'
import {
  PRICE_STATUS_OPTIONS,
  PRICE_TYPE_OPTIONS
} from './constants/room-price.constants'
import { IRoomPrice, IRoomPriceCalendarCell } from './types/room-price.types'
import { Tabs, ETabSize } from 'src/components/tabs'
import { audit } from '../../utils/audit'

type RoomPricePageView = 'list' | 'create' | 'edit'

const RoomPrices = () => {
  const [activeTab, setActiveTab] = useState('plans')
  const [view, setView] = useState<RoomPricePageView>('list')
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const [detailModalOpen, setDetailModalOpen] = useState(false)
  const [selectedItem, setSelectedItem] = useState<IRoomPrice | null>(null)
  const [rangeModalOpen, setRangeModalOpen] = useState(false)
  const [selectedCell, setSelectedCell] = useState<IRoomPriceCalendarCell | null>(null)
  const [calendarReloadKey, setCalendarReloadKey] = useState(0)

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
    roomTypeId,
    priceType,
    status,
    hasActiveFilters,
    onRoomTypeChange,
    onPriceTypeChange,
    onStatusChange,
    onTableChange,
    onResetFilters,
    refetch
  } = useRoomPrices()

  const { deleteRoomPrice } = useRoomPriceCrud()
  const { options: roomTypeOptions, loading: roomTypeLoading } = useRoomTypeOptions()

  const handleOpenCreate = () => {
    setView('create')
  }

  const handleOpenEdit = (item: IRoomPrice) => {
    setSelectedId(item.id)
    setView('edit')
  }

  const handleViewDetail = (item: IRoomPrice) => {
    setSelectedItem(item)
    setDetailModalOpen(true)
  }

  const handleDelete = async (item: IRoomPrice) => {
    try {
      await deleteRoomPrice(item.id)
      notify({ type: ENotify.SUCCESS, message: `Đã xóa bảng giá "${item.name}"` })
      audit('Giá phòng', 'Xóa bảng giá', item.name)
      refetch()

      if (detailModalOpen && selectedItem?.id === item.id) {
        setDetailModalOpen(false)
        setSelectedItem(null)
      }
    } catch (error: any) {
      notify({
        type: ENotify.ERROR,
        message: error?.response?.data?.message || 'Xóa bảng giá thất bại'
      })
    }
  }

  const handleOpenRangeModal = (cell: IRoomPriceCalendarCell) => {
    setSelectedCell(cell)
    setRangeModalOpen(true)
  }

  const handleBackToList = () => {
    setView('list')
    setSelectedId(null)
    refetch()
  }

  if (view === 'create') {
    return <RoomPriceCreatePage onBack={handleBackToList}/>
  }

  if (view === 'edit' && selectedId) {
    return <RoomPriceEditPage priceId={selectedId} onBack={handleBackToList}/>
  }

  return (
    <>
      <div className="page-heading">
        <div>
          <h1>Quản lý giá phòng</h1>
        </div>
      </div>

      <div style={{ marginBottom: 16 }}>
        <Tabs
          size={ETabSize.MIDDLE}
          activeKey={activeTab}
          onChange={setActiveTab}
          items={[
            {
              key: 'plans',
              label: 'Danh sách bảng giá'
            },
            {
              key: 'calendar',
              label: 'Calendar giá'
            }
          ]}
        />
      </div>

      {activeTab === 'calendar'
        ? (
          <section className="panel" style={{ padding: 16 }}>
            <RoomPriceCalendar
              canUpdate={can('ROOM_PRICES_UPDATE')}
              reloadKey={calendarReloadKey}
              onOpenRangeModal={handleOpenRangeModal}
            />
          </section>
          )
        : (
          <>
            <div className="toolbar">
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
                placeholder="Tất cả loại giá"
                allowClear
                value={priceType}
                onChange={onPriceTypeChange}
                style={{ minWidth: 170 }}
                options={PRICE_TYPE_OPTIONS}
              />

              <Select
                placeholder="Tất cả trạng thái"
                allowClear
                value={status}
                onChange={onStatusChange}
                style={{ minWidth: 160 }}
                options={PRICE_STATUS_OPTIONS}
              />

              {hasActiveFilters && (
                <Button onClick={onResetFilters}>Đặt lại bộ lọc</Button>
              )}

              <Button
                type="primary"
                icon={<PlusOutlined/>}
                disabled={!can('ROOM_PRICES_CREATE')}
                onClick={handleOpenCreate}
              >
                Thêm bảng giá
              </Button>
            </div>

            <section className="panel table-panel">
              <RoomPriceTable
                items={items}
                loading={loading}
                page={page}
                pageSize={pageSize}
                total={total}
                onTableChange={onTableChange}
                onViewDetail={handleViewDetail}
                onEdit={handleOpenEdit}
                onDelete={handleDelete}
                canUpdate={can('ROOM_PRICES_UPDATE')}
                canDelete={can('ROOM_PRICES_DELETE')}
              />
            </section>

            <RoomPriceDetailModal
              open={detailModalOpen}
              item={selectedItem}
              onClose={() => {
                setDetailModalOpen(false)
                setSelectedItem(null)
              }}
            />
          </>
          )}

      <PriceRangeModal
        open={rangeModalOpen}
        defaultRoomTypeId={selectedCell?.roomTypeId}
        defaultStartDate={selectedCell ? dayjs(selectedCell.date) : undefined}
        defaultEndDate={selectedCell ? dayjs(selectedCell.date) : undefined}
        canUpdate={can('ROOM_PRICES_UPDATE')}
        onClose={() => {
          setRangeModalOpen(false)
          setSelectedCell(null)
        }}
        onSuccess={() => {
          refetch()
          setCalendarReloadKey((k) => k + 1)
        }}
      />
    </>
  )
}

export default RoomPrices
