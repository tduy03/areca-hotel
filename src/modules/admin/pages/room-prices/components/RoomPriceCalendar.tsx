import { FC, useCallback, useEffect, useRef, useState } from 'react'
import { DatePicker, Spin, Table } from 'antd'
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
  onOpenRangeModal: (cell: IRoomPriceCalendarCell) => void
}

const weekdayLabel = (d: Dayjs) => {
  const labels = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7']
  return labels[d.day()]
}

const RoomPriceCalendar: FC<RoomPriceCalendarProps> = ({ canUpdate, onOpenRangeModal }) => {
  const [dates, setDates] = useState<Dayjs[]>([])
  const [data, setData] = useState<IRoomPriceCalendarResponse | null>(null)
  const [loading, setLoading] = useState(false)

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
    fetchCalendar(start, end)
  }, [fetchCalendar])

  const generateDates = (start: Dayjs, end: Dayjs) => {
    const arr: Dayjs[] = []
    let cur = start.clone()
    while (cur.isSame(end) || cur.isBefore(end)) {
      arr.push(cur.clone())
      cur = cur.add(1, 'day')
    }
    return arr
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
    fetchCalendar(from, to)
  }

  const cellMap = useCallback(
    (roomTypeId: number, dateKey: string): IRoomPriceCalendarCell | undefined =>
      data?.cells?.find((c) => c.roomTypeId === roomTypeId && c.date === dateKey),
    [data]
  )

  const columns: ColumnsType<IRoomTypeSummary> = [
    {
      title: 'Loại phòng',
      key: 'roomType',
      fixed: 'left',
      width: 180,
      render: (_, r) => (
        <div>
          <div style={{ fontWeight: 600, color: '#1e4752' }}>{r.name}</div>
          <div style={{ fontSize: 12, color: '#999' }}>Mã: {r.code}</div>
        </div>
      )
    },
    ...dates.map((d, idx) => {
      const key = d.format('YYYY-MM-DD')
      return {
        title: (
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 11, color: d.day() === 0 || d.day() === 6 ? '#fa8c16' : '#999' }}>
              {weekdayLabel(d)}
            </div>
            <div style={{ fontWeight: 600, fontSize: 12 }}>
              {d.format('DD/MM')}
            </div>
          </div>
        ),
        key,
        width: 92,
        align: 'center' as const,
        onCell: () =>
          ({
            style: {
              background: d.day() === 0 || d.day() === 6 ? '#fff7e6' : '#fff',
              cursor: canUpdate ? 'pointer' : 'default'
            }
          }) as any,
        render: (_: any, record: IRoomTypeSummary) => {
          const cell = cellMap(record.id, key)
          return (
            <div
              onClick={() => canUpdate && cell && onOpenRangeModal({ ...cell, roomTypeId: record.id })}
              style={{ minHeight: 40, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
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
                  <span style={{ color: '#ccc' }}>—</span>
                  )}
            </div>
          )
        }
      }
    })
  ]

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
        <DatePicker.RangePicker
          value={[dates[0] || null, dates[dates.length - 1] || null]}
          onChange={handleRangeChange}
          format="DD/MM/YYYY"
          disabledDate={(d) => d.isAfter(dayjs().add(180, 'day'))}
        />
        <Spin spinning={loading}>
          <div style={{ minWidth: 120, color: '#888' }}>
            {dates.length} ngày
          </div>
        </Spin>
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

      <div style={{ marginTop: 12, fontSize: 12, color: '#999' }}>
        <span style={{ background: '#fff7e6', padding: '2px 8px', borderRadius: 4, marginRight: 12 }}>
          Ô nền cam = cuối tuần
        </span>
        {canUpdate && (
          <span>Bấm vào một ô để cập nhật giá cho loại phòng theo khoảng ngày.</span>
        )}
      </div>
    </div>
  )
}

export default RoomPriceCalendar
