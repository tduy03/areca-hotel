import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import dayjs, { Dayjs } from 'dayjs'
import { notify } from 'src/utils/notify.util'
import { ENotify } from 'src/constants/enum'
import { CalendarApi } from '../api/calendar.api'
import {
  ICalendarResponse,
  TCalendarRoomState,
  TCalendarView
} from '../types/calendar.types'

export const CALENDAR_DEFAULT_DAYS = 14
export const CALENDAR_MAX_DAYS = 31

const getMonday = (d: Dayjs) => {
  const day = d.day()
  return day === 0 ? d.subtract(6, 'day') : d.subtract(day - 1, 'day')
}

const viewRange = (view: TCalendarView, cursor: Dayjs): [Dayjs, Dayjs] => {
  const c = cursor.startOf('day')
  if (view === 'day') return [c, c]
  if (view === 'week') {
    const monday = getMonday(c)
    return [monday, monday.add(6, 'day')]
  }
  return [c.startOf('month'), c.endOf('month')]
}

export const useCalendar = () => {
  const todayRef = useRef(dayjs().startOf('day'))
  const today = todayRef.current

  const [view, setViewState] = useState<TCalendarView>('week')
  const initialRange = useMemo(() => viewRange('week', today), [today])
  const [from, setFrom] = useState<Dayjs>(() => initialRange[0])
  const [to, setTo] = useState<Dayjs>(() => initialRange[1])
  const [data, setData] = useState<ICalendarResponse | null>(null)
  const [loading, setLoading] = useState(false)

  const [roomTypeId, setRoomTypeId] = useState<number | null>(null)
  const [floor, setFloor] = useState<string | null>(null)
  const [status, setStatus] = useState<TCalendarRoomState | null>(null)

  const requestIdRef = useRef(0)

  const switchView = useCallback((v: TCalendarView) => {
    setViewState(v)
    const [nf, nt] = viewRange(v, from)
    setFrom(nf)
    setTo(nt)
  }, [from])

  const dates = useMemo(() => {
    const result: Dayjs[] = []
    for (let d = from; !d.isAfter(to, 'day'); d = d.add(1, 'day')) {
      result.push(d.startOf('day'))
    }
    return result
  }, [from, to])

  const fetchCalendar = useCallback(async (start: Dayjs, end: Dayjs) => {
    const currentRequestId = ++requestIdRef.current
    try {
      setLoading(true)
      const response = await CalendarApi.getRange(start.format('YYYY-MM-DD'), end.format('YYYY-MM-DD'))
      if (currentRequestId === requestIdRef.current) {
        if (response.data.status === 200 && response.data.data) {
          setData(response.data.data)
        } else {
          notify({ type: ENotify.ERROR, message: response?.data?.message || 'Không tải được calendar' })
        }
      }
    } catch (error: any) {
      if (currentRequestId === requestIdRef.current) {
        notify({
          type: ENotify.ERROR,
          message: error?.response?.data?.message || 'Không tải được calendar'
        })
      }
    } finally {
      if (currentRequestId === requestIdRef.current) {
        setLoading(false)
      }
    }
  }, [])

  useEffect(() => {
    fetchCalendar(from, to)
  }, [from, to, fetchCalendar])

  const navigate = useCallback((delta: number) => {
    const spanDays = to.diff(from, 'day') + 1
    setFrom((f) => f.add(delta * spanDays, 'day'))
    setTo((t) => t.add(delta * spanDays, 'day'))
  }, [from, to])

  const goToday = useCallback(() => {
    setViewState('day')
    setFrom(today)
    setTo(today)
  }, [today])

  const handleRangeChange = useCallback((value: [Dayjs | null, Dayjs | null] | null) => {
    if (!value || !value[0] || !value[1]) return
    const start = value[0].startOf('day')
    const end = value[1].startOf('day')
    if (end.diff(start, 'day') >= CALENDAR_MAX_DAYS) {
      notify({
        type: ENotify.ERROR,
        message: `Chỉ xem tối đa ${CALENDAR_MAX_DAYS} ngày`
      })
      return
    }
    setFrom(start)
    setTo(end)
  }, [])

  const refresh = useCallback(() => fetchCalendar(from, to), [fetchCalendar, from, to])

  const allRooms = data?.rooms || []
  const floors = useMemo(
    () => Array.from(new Set(allRooms.map((r) => r.floor || '').filter(Boolean))).sort(),
    [allRooms]
  )

  const rooms = useMemo(() => {
    return allRooms.filter((r) => {
      if (roomTypeId != null && r.roomTypeId !== roomTypeId) return false
      if (floor != null && (r.floor || '') !== floor) return false
      if (status != null && r.roomStatus !== status) return false
      return true
    })
  }, [allRooms, roomTypeId, floor, status])

  const bookings = data?.bookings || []

  const displayRange =
    to.isSame(from, 'day')
      ? from.format('DD/MM/YYYY')
      : `${from.format('DD/MM')} – ${to.format('DD/MM/YYYY')}`

  return {
    data,
    loading,
    view,
    setView: switchView,
    from,
    to,
    dates,
    rooms,
    allRooms,
    bookings,
    displayRange,
    filters: { roomTypeId, floor, status },
    setRoomTypeId,
    setFloor,
    setStatus,
    floors,
    navigate,
    goToday,
    handleRangeChange,
    refresh,
    today
  }
}
