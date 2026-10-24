import { CSSProperties, FC, Fragment, useCallback, useEffect, useRef, useState } from 'react'
import { Button, DatePicker, Segmented, Select, Spin } from 'antd'
import { EditOutlined } from '@ant-design/icons'
import dayjs, { Dayjs } from 'dayjs'
import { notify } from 'src/utils/notify.util'
import { ENotify } from 'src/constants/enum'
import { RoomPriceApi } from '../api/room-price.api'
import {
  formatPrice,
  PRICE_CALENDAR_MAX_DAYS,
  PRICE_TYPE_TABS,
  ROOM_FUND_CHANNEL_OPTIONS,
  ROOM_FUND_VIEW_OPTIONS,
  ROOM_PRICE_VIEW_TYPE_OPTIONS
} from '../constants/room-price.constants'
import {
  IRoomInventoryDay,
  IRoomPriceCalendarCell,
  IRoomTypeSummary
} from '../types/room-price.types'

type TRoomFundView = 'room-type' | 'channel' | 'price-type'

interface IRoomTypeSection {
  key: string
  roomType: IRoomTypeSummary
  priceCells: Record<string, IRoomPriceCalendarCell | undefined>
  inventory: Record<string, IRoomInventoryDay | undefined>
}

interface RoomPriceCalendarProps {
  canUpdate: boolean
  reloadKey?: number
  onOpenRangeModal: (cell: IRoomPriceCalendarCell) => void
}

const WEEKDAYS_FULL = ['Chủ Nhật', 'Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7']
const DAY_KEY = 'YYYY-MM-DD'

const generateDates = (start: Dayjs, end: Dayjs) => {
  const arr: Dayjs[] = []
  let cur = start.clone()
  while (cur.isSame(end) || cur.isBefore(end)) {
    arr.push(cur.clone())
    cur = cur.add(1, 'day')
  }
  return arr
}

const RoomPriceCalendar: FC<RoomPriceCalendarProps> = ({ canUpdate, reloadKey = 0, onOpenRangeModal }) => {
  const [viewBy, setViewBy] = useState<TRoomFundView>('room-type')
  const [priceType, setPriceType] = useState('DEFAULT')
  const [channel, setChannel] = useState(ROOM_FUND_CHANNEL_OPTIONS[0].value)
  const [dates, setDates] = useState<Dayjs[]>(() => {
    const start = dayjs().startOf('day')
    return generateDates(start, start.add(15, 'day'))
  })
  const [roomTypes, setRoomTypes] = useState<IRoomTypeSummary[]>([])
  const [priceCells, setPriceCells] = useState<Record<string, IRoomPriceCalendarCell | undefined>>({})
  const [inventory, setInventory] = useState<Record<string, IRoomInventoryDay | undefined>>({})
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [priceSelection, setPriceSelection] = useState<{ roomTypeId: number; dateKeys: string[] } | null>(null)
  const lastClickedRef = useRef<{ roomTypeId: number; dateKey: string } | null>(null)
  const requestIdRef = useRef(0)
  const effectivePriceType = viewBy === 'channel'
    ? ROOM_FUND_CHANNEL_OPTIONS.find((c) => c.value === channel)?.priceType || 'AGENCY'
    : priceType

  const invKey = (roomTypeId: number, dateKey: string) => `${roomTypeId}|${dateKey}`
  const priceKey = (roomTypeId: number, dateKey: string) => `${roomTypeId}|${dateKey}|${effectivePriceType}`

  const fetchAll = useCallback(async (from: Dayjs, to: Dayjs, type: string) => {
    const currentRequestId = ++requestIdRef.current
    const fromStr = from.format(DAY_KEY)
    const toStr = to.format(DAY_KEY)
    setLoading(true)
    try {
      const fetchPriceType = async (pt: string) => {
        const res = await RoomPriceApi.getCalendar(fromStr, toStr, pt)
        return { priceType: pt, data: res.data?.status === 200 ? res.data.data : null }
      }
      const wantedTypes = [type, ...PRICE_TYPE_TABS.map((t) => t.value)].filter(
        (v, i, arr) => arr.indexOf(v) === i
      )
      const [invRes, ...priceResults] = await Promise.all([
        RoomPriceApi.getInventory(fromStr, toStr),
        ...wantedTypes.map(fetchPriceType)
      ])
      if (currentRequestId !== requestIdRef.current) return
      const nextPriceCells: Record<string, IRoomPriceCalendarCell | undefined> = {}
      const nextRoomTypes: IRoomTypeSummary[] = []
      priceResults.forEach((r) => {
        r.data?.roomTypes?.forEach((rt) => {
          if (!nextRoomTypes.some((x) => x.id === rt.id)) nextRoomTypes.push(rt)
        })
        r.data?.cells?.forEach((c) => {
          const key = `${c.roomTypeId}|${dayjs(c.date).format(DAY_KEY)}|${r.priceType}`
          nextPriceCells[key] = c
        })
      })
      const nextInventory: Record<string, IRoomInventoryDay | undefined> = {}
      invRes.data?.data?.days?.forEach((d) => {
        nextInventory[`${d.roomTypeId}|${dayjs(d.date).format(DAY_KEY)}`] = d
      })
      const invTypes = invRes.data?.data?.roomTypes || []
      invTypes.forEach((rt) => {
        if (!nextRoomTypes.some((x) => x.id === rt.id)) nextRoomTypes.push(rt)
      })
      setRoomTypes(nextRoomTypes)
      setPriceCells(nextPriceCells)
      setInventory(nextInventory)
    } catch (error: any) {
      if (currentRequestId === requestIdRef.current) {
        notify({
          type: ENotify.ERROR,
          message: error?.response?.data?.message || 'Không tải được dữ liệu quỹ phòng'
        })
      }
    } finally {
      if (currentRequestId === requestIdRef.current) setLoading(false)
    }
  }, [])

  const reload = useCallback(() => {
    if (dates.length > 0) fetchAll(dates[0], dates[dates.length - 1], effectivePriceType)
  }, [dates, effectivePriceType, fetchAll])

  useEffect(() => {
    setPriceSelection(null)
    lastClickedRef.current = null
    reload()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [viewBy, priceType, channel])

  useEffect(() => {
    if (reloadKey > 0) reload()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reloadKey])

  const handleRangeChange = (value: [Dayjs | null, Dayjs | null] | null) => {
    if (!value || !value[0] || !value[1]) return
    const from = value[0].startOf('day')
    const to = value[1].startOf('day')
    if (to.diff(from, 'day') > PRICE_CALENDAR_MAX_DAYS) {
      notify({ type: ENotify.ERROR, message: `Chỉ xem tối đa ${PRICE_CALENDAR_MAX_DAYS} ngày` })
      return
    }
    setDates(generateDates(from, to))
    setPriceSelection(null)
    lastClickedRef.current = null
    fetchAll(from, to, effectivePriceType)
  }

  const sections: IRoomTypeSection[] = roomTypes.map((rt) => {
    const priceCellsByDate: Record<string, IRoomPriceCalendarCell | undefined> = {}
    const inventoryByDate: Record<string, IRoomInventoryDay | undefined> = {}
    dates.forEach((d) => {
      const key = d.format(DAY_KEY)
      priceCellsByDate[key] = priceCells[priceKey(rt.id, key)]
      inventoryByDate[key] = inventory[invKey(rt.id, key)]
    })
    return { key: `rt-${rt.id}`, roomType: rt, priceCells: priceCellsByDate, inventory: inventoryByDate }
  })

  const totalsByDate = dates.map((d) => {
    const key = d.format(DAY_KEY)
    let sold = 0
    let held = 0
    let broken = 0
    let closed = 0
    let total = 0
    let extraBed = 0
    roomTypes.forEach((rt) => {
      const inv = inventory[invKey(rt.id, key)]
      total += inv?.totalRooms ?? rt.roomCount ?? 0
      sold += inv?.soldCount ?? 0
      held += inv?.heldCount ?? 0
      broken += inv?.outOfOrderCount ?? 0
      closed += inv?.closedCount ?? 0
      extraBed += inv?.extraBedCount ?? 0
    })
    const available = Math.max(0, total - sold - broken - closed)
    return {
      key,
      sold,
      held,
      broken,
      closed,
      total,
      extraBed,
      available,
      occupancy: total > 0 ? `${((sold * 100) / total).toFixed(1)}%` : '0.0%'
    }
  })

  const openPriceModal = (record: IRoomTypeSummary, startKey: string, endKey?: string) => {
    const weekday = dayjs(startKey).day()
    onOpenRangeModal({
      date: startKey,
      endDate: endKey,
      roomTypeId: record.id,
      roomTypeName: record.name,
      priceType: effectivePriceType,
      isWeekend: weekday === 0 || weekday === 6
    })
  }

  const handlePriceCellClick = (record: IRoomTypeSummary, d: Dayjs, isShift: boolean) => {
    if (!canUpdate) {
      notify({ type: ENotify.WARNING, message: 'Bạn không có quyền cập nhật giá phòng' })
      return
    }
    const dateKey = d.format(DAY_KEY)
    const last = lastClickedRef.current
    const fromDate = last ? dayjs(last.dateKey) : null
    if (
      isShift &&
      last &&
      last.roomTypeId === record.id &&
      fromDate &&
      !d.isBefore(fromDate, 'day')
    ) {
      const dateKeys: string[] = []
      let cur = fromDate
      while (cur.isSame(d) || cur.isBefore(d)) {
        dateKeys.push(cur.format(DAY_KEY))
        cur = cur.add(1, 'day')
      }
      setPriceSelection({ roomTypeId: record.id, dateKeys })
      lastClickedRef.current = null
      openPriceModal(record, fromDate.format(DAY_KEY), dateKey)
      return
    }
    lastClickedRef.current = { roomTypeId: record.id, dateKey }
    setPriceSelection({ roomTypeId: record.id, dateKeys: [dateKey] })
    openPriceModal(record, dateKey)
  }

  const handleBulkPriceUpdate = (record: IRoomTypeSummary) => {
    if (!canUpdate) {
      notify({ type: ENotify.WARNING, message: 'Bạn không có quyền cập nhật giá phòng' })
      return
    }
    if (!dates.length) return
    openPriceModal(record, dates[0].format(DAY_KEY), dates[dates.length - 1].format(DAY_KEY))
  }

  // Số Đóng bán đang sửa (chưa lưu) theo ô: key = roomTypeId|dateKey
  const [closeDrafts, setCloseDrafts] = useState<Record<string, number>>({})

  const closedValue = (roomTypeId: number, dateKey: string, fallback: number) => {
    const draft = closeDrafts[invKey(roomTypeId, dateKey)]
    return draft === undefined ? fallback : draft
  }

  const pendingCount = Object.keys(closeDrafts).length

  const handleSaveInventory = async () => {
    if (!canUpdate || pendingCount === 0 || saving) return
    setSaving(true)
    try {
      const items = Object.entries(closeDrafts).map(([key, closedCount]) => {
        const [roomTypeId, date] = key.split('|')
        return { roomTypeId: Number(roomTypeId), date, closedCount }
      })
      const res = await RoomPriceApi.updateInventory(items)
      if (res.data?.status === 200) {
        notify({ type: ENotify.SUCCESS, message: res.data.message || 'Đã lưu thay đổi Đóng/Mở bán' })
        setCloseDrafts({})
        reload()
      } else {
        notify({ type: ENotify.ERROR, message: res.data?.message || 'Lưu thay đổi thất bại' })
      }
    } catch (error: any) {
      notify({
        type: ENotify.ERROR,
        message: error?.response?.data?.message || 'Lưu thay đổi thất bại'
      })
    } finally {
      setSaving(false)
    }
  }

  const handleBulkClose = async (closeAll: boolean, scope: 'all' | 'channel-or-type') => {
    if (!canUpdate || !dates.length) return
    const label = closeAll ? 'Đóng hết' : 'Mở hết'
    const target = scope === 'all' ? 'toàn bộ các kênh' : 'kênh/loại giá đang xem'
    if (!window.confirm(`${label} ${target} từ ${dates[0].format('DD/MM/YYYY')} đến ${dates[dates.length - 1].format('DD/MM/YYYY')}?`)) {
      return
    }
    setSaving(true)
    try {
      const res = await RoomPriceApi.bulkCloseInventory({
        fromDate: dates[0].format(DAY_KEY),
        toDate: dates[dates.length - 1].format(DAY_KEY),
        closeAll
      })
      if (res.data?.status === 200) {
        notify({ type: ENotify.SUCCESS, message: res.data.message || `${label} thành công` })
        setCloseDrafts({})
        reload()
      } else {
        notify({ type: ENotify.ERROR, message: res.data?.message || `${label} thất bại` })
      }
    } catch (error: any) {
      notify({
        type: ENotify.ERROR,
        message: error?.response?.data?.message || `${label} thất bại`
      })
    } finally {
      setSaving(false)
    }
  }

  const stickyColStyle: CSSProperties = {
    position: 'sticky',
    left: 0,
    background: '#fff',
    zIndex: 2,
    minWidth: 170,
    maxWidth: 170,
    textAlign: 'left'
  }

  const thStyle: CSSProperties = {
    border: '1px solid #e8e8e8',
    padding: '6px 4px',
    background: '#fafafa',
    fontWeight: 600,
    textAlign: 'center',
    whiteSpace: 'nowrap'
  }

  const tdStyle: CSSProperties = {
    border: '1px solid #e8e8e8',
    padding: '4px 6px',
    textAlign: 'center'
  }

  const rowLabelStyle: CSSProperties = {
    ...tdStyle,
    ...stickyColStyle,
    color: '#595959',
    fontSize: 13
  }

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12, flexWrap: 'wrap' }}>
        <span style={{ fontWeight: 500 }}>Xem theo:</span>
        <Segmented
          value={viewBy}
          onChange={(value) => setViewBy(value as TRoomFundView)}
          options={ROOM_FUND_VIEW_OPTIONS}
        />
        <span style={{ fontWeight: 500 }}>
          {viewBy === 'room-type' ? 'Hạng phòng:' : viewBy === 'channel' ? 'Kênh bán:' : 'Loại giá:'}
        </span>
        {viewBy === 'room-type' && (
          <Select
            value={priceType}
            onChange={(value) => setPriceType(String(value))}
            options={ROOM_PRICE_VIEW_TYPE_OPTIONS}
            style={{ minWidth: 150 }}
          />
        )}
        {viewBy === 'channel' && (
          <Select
            value={channel}
            onChange={(value) => setChannel(String(value))}
            options={ROOM_FUND_CHANNEL_OPTIONS.map((c) => ({ label: c.label, value: c.value }))}
            style={{ minWidth: 150 }}
          />
        )}
        {viewBy === 'price-type' && (
          <Select
            value={priceType}
            onChange={(value) => setPriceType(String(value))}
            options={PRICE_TYPE_TABS}
            style={{ minWidth: 150 }}
          />
        )}
        <DatePicker.RangePicker
          value={[dates[0] || null, dates[dates.length - 1] || null]}
          onChange={handleRangeChange}
          format="DD/MM/YYYY"
          allowClear={false}
          disabledDate={(d) => d.isAfter(dayjs().add(180, 'day'))}
        />
      </div>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          marginBottom: 12,
          flexWrap: 'wrap'
        }}
      >
        <strong style={{ fontSize: 13 }}>Đóng/Mở bán phòng:</strong>
        <Button size="small" disabled={!canUpdate || saving} onClick={() => handleBulkClose(false, 'channel-or-type')}>
          Đóng/Mở theo kênh bán
        </Button>
        <Button size="small" disabled={!canUpdate || saving} onClick={() => handleBulkClose(false, 'channel-or-type')}>
          Đóng/Mở theo loại giá
        </Button>
        <Button size="small" disabled={!canUpdate || saving} onClick={() => handleBulkClose(false, 'all')}>
          Đóng/Mở toàn bộ các kênh
        </Button>
        <Button
          size="small"
          type="primary"
          disabled={!canUpdate || pendingCount === 0}
          loading={saving}
          onClick={handleSaveInventory}
          style={{ marginLeft: 'auto' }}
        >
          {`Lưu thay đổi (${pendingCount})`}
        </Button>
      </div>

      <Spin spinning={loading}>
        <div style={{ overflow: 'auto', border: '1px solid #e8e8e8', background: '#fff' }}>
          <table style={{ width: 'max-content', minWidth: '100%', borderCollapse: 'separate', borderSpacing: 0, fontSize: 12 }}>
            <thead>
              <tr>
                <th rowSpan={2} style={{ ...stickyColStyle, ...thStyle, minWidth: 220, zIndex: 4 }}>
                  {viewBy === 'price-type' ? 'Loại giá / Hạng phòng' : 'Hạng phòng'}
                </th>
                {dates.map((d) => {
                  const today = d.isSame(dayjs(), 'day')
                  return (
                    <Fragment key={d.format(DAY_KEY)}>
                      <th style={{ ...thStyle, ...(today ? { background: '#e6f4ff', color: '#0958d9' } : {}), minWidth: 92 }}>
                        {WEEKDAYS_FULL[d.day()]}
                      </th>
                    </Fragment>
                  )
                })}
              </tr>
              <tr>
                {dates.map((d) => {
                  const today = d.isSame(dayjs(), 'day')
                  return <th key={d.format(DAY_KEY)} style={{ ...thStyle, ...(today ? { background: '#e6f4ff', color: '#0958d9' } : {}), minWidth: 92 }}>{d.format('DD/MM')}</th>
                })}
              </tr>
            </thead>
            <tbody>
              {sections.map((section) => {
                const rt = section.roomType
                const roomCount = section.inventory[dates[0]?.format(DAY_KEY)]?.totalRooms ?? rt.roomCount ?? 0
                return (
                  <Fragment key={section.key}>
                    <tr>
                      <td colSpan={dates.length + 1} style={{ ...stickyColStyle, ...tdStyle, background: '#f0f2f5', textAlign: 'left', fontWeight: 600, zIndex: 2 }}>
                        {rt.name} <span style={{ color: '#8c8c8c', fontWeight: 400 }}>· {roomCount} phòng</span>
                      </td>
                    </tr>
                    <tr>
                      <td style={{ ...stickyColStyle, ...rowLabelStyle, zIndex: 2 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <span>Giá bán</span>
                          <Button type="text" size="small" disabled={!canUpdate} onClick={() => handleBulkPriceUpdate(rt)}>
                            (Cập nhật)
                          </Button>
                        </div>
                      </td>
                      {dates.map((d) => {
                        const dateKey = d.format(DAY_KEY)
                        const cell = section.priceCells[dateKey]
                        const selected = priceSelection?.roomTypeId === rt.id && priceSelection.dateKeys.includes(dateKey)
                        const today = d.isSame(dayjs(), 'day')
                        return (
                          <td key={dateKey} onClick={(event) => handlePriceCellClick(rt, d, event.shiftKey)} style={{ ...tdStyle, cursor: canUpdate ? 'pointer' : 'default', background: selected ? '#fffbe6' : today ? '#f0f8ff' : d.day() === 0 || d.day() === 6 ? '#fffbe6' : undefined, color: cell?.price ? '#1677ff' : '#bfbfbf', fontWeight: cell?.price ? 600 : 400 }}>
                            {cell?.price != null ? <><span>{formatPrice(cell.price)}</span><EditOutlined style={{ marginLeft: 4, fontSize: 11 }}/></> : <span title="Chưa có giá">—</span>}
                          </td>
                        )
                      })}
                    </tr>
                    <tr>
                      <td style={{ ...stickyColStyle, ...rowLabelStyle, zIndex: 2 }}>Còn trống</td>
                      {dates.map((d) => {
                        const inv = section.inventory[d.format(DAY_KEY)]
                        const total = inv?.totalRooms ?? roomCount
                        const closed = closedValue(rt.id, d.format(DAY_KEY), inv?.closedCount ?? 0)
                        return <td key={d.format(DAY_KEY)} style={tdStyle}>{Math.max(0, total - (inv?.soldCount ?? 0) - (inv?.outOfOrderCount ?? 0) - closed)}</td>
                      })}
                    </tr>
                  </Fragment>
                )
              })}
              <tr>
                <td style={{ ...stickyColStyle, ...tdStyle, background: '#fafafa', fontWeight: 600, zIndex: 2 }}>Tổng còn trống</td>
                {totalsByDate.map((t) => <td key={t.key} style={{ ...tdStyle, background: '#fafafa', fontWeight: 600 }}>{t.available}</td>)}
              </tr>
            </tbody>
          </table>
        </div>
      </Spin>
    </div>
  )
}

export default RoomPriceCalendar
