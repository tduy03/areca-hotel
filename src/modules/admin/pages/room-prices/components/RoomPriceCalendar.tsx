import { FC, useCallback, useEffect, useRef, useState } from 'react'
import { Button, DatePicker, Spin, Table } from 'antd'
import { ReloadOutlined } from '@ant-design/icons'
import dayjs, { Dayjs } from 'dayjs'
import type { ColumnsType } from 'antd/es/table'
import { notify } from 'src/utils/notify.util'
import { ENotify } from 'src/constants/enum'
import { RoomPriceApi } from '../api/room-price.api'
import {
  formatPrice,
  priceTypeColor,
  PRICE_CALENDAR_MAX_DAYS
} from '../constants/room-price.constants'
import {
  IRoomPriceCalendarCell,
  IRoomPriceCalendarResponse,
  IRoomTypeSummary
} from '../types/room-price.types'

interface RoomPriceCalendarProps {
  canUpdate: boolean
  /** Tăng giá trị này để buộc calendar tải lại dữ liệu (dùng sau khi lưu giá) */
  reloadKey?: number
  onOpenRangeModal: (cell: IRoomPriceCalendarCell) => void
}

const weekdayLabel = (d: Dayjs) => {
  const labels = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7']
  return labels[d.day()]
}

const RoomPriceCalendar: FC<RoomPriceCalendarProps> = ({ canUpdate, reloadKey = 0, onOpenRangeModal }) => {
  const [dates, setDates] = useState<Dayjs[]>([])
  const [data, setData] = useState<IRoomPriceCalendarResponse | null>(null)
  const [loading, setLoading] = useState(false)
  const [selection, setSelection] = useState<{ roomTypeId: number; dateKeys: string[] } | null>(null)
  const lastClickedRef = useRef<{ roomTypeId: number; dateKey: string } | null>(null)

  const requestIdRef = useRef(0)

  const fetchCalendar = useCallback(async (from: Dayjs, to: Dayjs) => {
    const currentRequestId = ++requestIdRef.current
    try {
      setLoading(true)
      const response = await RoomPriceApi.getCalendar(from.format('YYYY-MM-DD'), to.format('YYYY-MM-DD'))
      if (currentRequestId === requestIdRef.current && response.data.status === 200 && response.data.data) {
        setData(response.data.data)
      }
    } catch (error: any) {
      if (currentRequestId === requestIdRef.current) {
        notify({
          type: ENotify.ERROR,
          message: error?.response?.data?.message || 'Không tải được calendar giá'
        })
      }
    } finally {
      if (currentRequestId === requestIdRef.current) {
        setLoading(false)
      }
    }
  }, [])

  useEffect(() => {
    const start = dayjs().startOf('day')
    const end = start.add(13, 'day')
    setDates(generateDates(start, end))
    setSelection(null)
    lastClickedRef.current = null
    fetchCalendar(start, end)
  }, [fetchCalendar])

  // Tải lại dữ liệu khi lưu giá thành công (page tăng reloadKey)
  useEffect(() => {
    if (reloadKey > 0 && dates.length > 0) {
      fetchCalendar(dates[0], dates[dates.length - 1])
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reloadKey])

  const generateDates = (start: Dayjs, end: Dayjs) => {
    const arr: Dayjs[] = []
    let cur = start.clone()
    while (cur.isSame(end) || cur.isBefore(end)) {
      arr.push(cur.clone())
      cur = cur.add(1, 'day')
    }
    return arr
  }

  const handleRefresh = () => {
    if (!dates.length) return
    fetchCalendar(dates[0], dates[dates.length - 1])
  }

  const handleQuickRange = (days: number | 'today') => {
    const start = dayjs().startOf('day')
    const end = days === 'today' ? start : start.add(days - 1, 'day')
    setDates(generateDates(start, end))
    setSelection(null)
    lastClickedRef.current = null
    fetchCalendar(start, end)
  }

  const handleRangeChange = (value: [Dayjs | null, Dayjs | null] | null) => {
    if (!value || !value[0] || !value[1]) return
    const from = value[0].startOf('day')
    const to = value[1].startOf('day')
    if (to.diff(from, 'day') > PRICE_CALENDAR_MAX_DAYS) {
      notify({
        type: ENotify.ERROR,
        message: `Chỉ xem tối đa ${PRICE_CALENDAR_MAX_DAYS} ngày`
      })
      return
    }
    setDates(generateDates(from, to))
    setSelection(null)
    lastClickedRef.current = null
    fetchCalendar(from, to)
  }

  const isSelected = (roomTypeId: number, dateKey: string) =>
    selection?.roomTypeId === roomTypeId && selection.dateKeys.includes(dateKey)

  /** Click ô: click thường = đặt giá cho ngày đó; Shift+Click = chọn khoảng từ ô đã click trước đó */
  const handleCellClick = (record: IRoomTypeSummary, d: Dayjs, isShift: boolean) => {
    if (!canUpdate) {
      notify({
        type: ENotify.WARNING,
        message: 'Bạn không có quyền cập nhật giá phòng'
      })
      return
    }

    const dateKey = d.format('YYYY-MM-DD')
    const last = lastClickedRef.current
    const fromDate = last ? dayjs(last.dateKey) : null

    if (
      isShift &&
      last &&
      last.roomTypeId === record.id &&
      fromDate &&
      !d.isBefore(fromDate, 'day')
    ) {
      // Shift+Click: chọn khoảng ngày trên cùng 1 hạng phòng
      const dateKeys: string[] = []
      let cur = fromDate
      while (cur.isSame(d) || cur.isBefore(d)) {
        dateKeys.push(cur.format('YYYY-MM-DD'))
        cur = cur.add(1, 'day')
      }
      setSelection({ roomTypeId: record.id, dateKeys })
      lastClickedRef.current = null
      onOpenRangeModal({
        date: fromDate.format('YYYY-MM-DD'),
        roomTypeId: record.id,
        roomTypeName: record.name,
        price: undefined,
        priceType: undefined,
        roomPriceId: undefined,
        isWeekend: false
      })
      return
    }

    // Click thường: đặt giá cho ngày đó
    lastClickedRef.current = { roomTypeId: record.id, dateKey }
    setSelection({ roomTypeId: record.id, dateKeys: [dateKey] })
    onOpenRangeModal({
      date: dateKey,
      roomTypeId: record.id,
      roomTypeName: record.name,
      price: undefined,
      priceType: undefined,
      roomPriceId: undefined,
      isWeekend: d.day() === 0 || d.day() === 6
    })
  }

  const cellMap = useCallback(
    (roomTypeId: number, dateKey: string): IRoomPriceCalendarCell | undefined =>
      data?.cells?.find((c) => c.roomTypeId === roomTypeId && c.date === dateKey),
    [data]
  )

  const columns: ColumnsType<IRoomTypeSummary> = [
    {
      title: 'Hạng phòng',
      key: 'roomType',
      fixed: 'left',
      width: 180,
      render: (_, r) => (
        <div>
          <div style={{ fontWeight: 600, color: '#173D2D' }}>{r.name}</div>
          <div style={{ fontSize: 12, color: '#999' }}>Mã: {r.code}</div>
        </div>
      )
    },
    ...dates.map((d, idx) => {
      const key = d.format('YYYY-MM-DD')
      const isToday = d.isSame(dayjs(), 'day')
      const isWeekend = d.day() === 0 || d.day() === 6
      return {
        title: (
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 11, color: isWeekend ? '#fa8c16' : '#999' }}>
              {weekdayLabel(d)}
            </div>
            <div style={{ fontWeight: 600, fontSize: 12 }}>
              {d.format('DD/MM')}
            </div>
            {isToday && (
              <div style={{ fontSize: 9, color: '#1677ff', fontWeight: 700 }}>
                HÔM NAY
              </div>
            )}
          </div>
        ),
        key,
        width: 92,
        align: 'center' as const,
        onCell: () =>
          ({
            style: {
              background: isToday
                ? '#e6f4ff'
                : isWeekend
                  ? '#fff7e6'
                  : '#fff',
              cursor: canUpdate ? 'pointer' : 'default'
            }
          }) as any,
        render: (_: any, record: IRoomTypeSummary) => {
          const cell = cellMap(record.id, key)
          const selected = isSelected(record.id, key)
          return (
            <div
              onClick={(e) => handleCellClick(record, d, Boolean(e.shiftKey))}
              title={
                canUpdate
                  ? 'Bấm để đặt giá ngày này · Shift+Click để chọn khoảng ngày'
                  : 'Bạn không có quyền cập nhật giá'
              }
              style={{
                minHeight: 40,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: 6,
                outline: selected ? '2px solid #1677ff' : 'none',
                outlineOffset: -2,
                background: selected ? 'rgba(22, 119, 255, 0.08)' : 'transparent'
              }}
            >
              {cell && cell.price !== undefined && cell.price !== null
                ? (
                  <div style={{ lineHeight: 1.2 }}>
                    <div style={{ fontWeight: 600, fontSize: 12, color: '#cf1322' }}>
                      {formatPrice(cell.price)}
                    </div>
                    <div>
                      <span
                        style={{
                          fontSize: 10,
                          color: priceTypeColor(cell.priceType || 'DEFAULT'),
                          fontWeight: 600
                        }}
                      >
                        {cell.priceType || ''}
                      </span>
                    </div>
                  </div>
                  )
                : (
                  <span
                    style={{
                      color: '#ccc',
                      fontSize: 14,
                      lineHeight: 1,
                      fontWeight: 700
                    }}
                  >
                    +
                  </span>
                  )}
            </div>
          )
        }
      }
    })
  ]

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16, flexWrap: 'wrap' }}>
        <DatePicker.RangePicker
          value={[dates[0] || null, dates[dates.length - 1] || null]}
          onChange={handleRangeChange}
          format="DD/MM/YYYY"
          disabledDate={(d) => d.isAfter(dayjs().add(180, 'day'))}
        />
        <Button onClick={() => handleQuickRange('today')}>Hôm nay</Button>
        <Button onClick={() => handleQuickRange(7)}>7 ngày</Button>
        <Button onClick={() => handleQuickRange(14)}>14 ngày</Button>
        <Button onClick={() => handleQuickRange(30)}>30 ngày</Button>
        <Spin spinning={loading}>
          <div style={{ minWidth: 90, color: '#888', textAlign: 'center' }}>
            {dates.length} ngày
          </div>
        </Spin>
        <Button
          icon={<ReloadOutlined/>}
          onClick={handleRefresh}
          loading={loading}
          disabled={!dates.length}
          style={{ marginLeft: 'auto' }}
        >
          Tải lại
        </Button>
      </div>

      <div style={{ overflowX: 'auto' }}>
        <Table<IRoomTypeSummary>
          rowKey="id"
          columns={columns}
          dataSource={data?.roomTypes || []}
          loading={loading}
          pagination={false}
          scroll={{ x: 180 + dates.length * 92 }}
          size="small"
        />
      </div>

      <div style={{ marginTop: 12, fontSize: 12, color: '#999', lineHeight: 1.7 }}>
        <span style={{ background: '#fff7e6', padding: '2px 8px', borderRadius: 4, marginRight: 8 }}>
          Nền cam = cuối tuần
        </span>
        <span style={{ background: '#e6f4ff', padding: '2px 8px', borderRadius: 4, marginRight: 8 }}>
          Cột xanh = hôm nay
        </span>
        <span style={{ background: '#f5f5f5', padding: '2px 8px', borderRadius: 4, marginRight: 8 }}>
          Ô "+" = chưa có giá
        </span>
        {canUpdate
          ? (
            <span>
              Bấm vào một ô để đặt giá cho ngày đó · <strong>Shift+Click</strong> ô thứ hai để đặt
              giá cho cả khoảng ngày · Lưu xong calendar tự cập nhật.
            </span>
            )
          : (
            <span>Bạn chỉ có quyền xem giá.</span>
            )}
      </div>
    </div>
  )
}

export default RoomPriceCalendar
