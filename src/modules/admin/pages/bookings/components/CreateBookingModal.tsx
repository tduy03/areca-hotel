import { FC, useEffect, useState, useMemo, useRef } from 'react'
import {
  Modal,
  Form,
  Input,
  InputNumber,
  Select,
  DatePicker,
  Checkbox,
  Row,
  Col,
  Button,
  Divider,
  Tag,
  Popconfirm,
  Space,
  Typography
} from 'antd'
import {
  CalendarOutlined,
  HomeOutlined,
  UserOutlined,
  FileTextOutlined,
  WalletOutlined,
  LoginOutlined,
  LogoutOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  SaveOutlined
} from '@ant-design/icons'
import dayjs, { Dayjs } from 'dayjs'
import { notify } from 'src/utils/notify.util'
import { ENotify } from 'src/constants/enum'
import { BookingApi } from '../api/booking.api'
import { ProvinceApi } from '../api/province.api'
import { RoomTypeApi } from '../../room-types/api/room-type.api'
import { RoomApi } from '../../rooms/api/room.api'
import { UserApi } from '../../users/api/user.api'
import { CustomerApi } from '../../customers/api/customer.api'
import { IRoomOption } from '../../rooms/types/room.types'
import { roomStatusLabel } from '../../rooms/constants/room.constants'
import { IRoomTypeSummary } from '../../room-types/types/room-type.types'
import { IUser } from '../../users/types/user.types'
import { EBookingPaymentMethod, BOOKING_PAYMENT_METHOD_LABELS } from '../types/payment.types'
import { IBookingItem, IBookingCreateRequest, IBookingUpdateRequest } from '../types/booking.types'
import { bookingStatusLabel } from '../../room-calendar/constants/calendar.constants'

const { Text } = Typography

interface BookingFormModalProps {
  open: boolean
  bookingId?: number | null
  onClose: () => void
  onSuccess: () => void
}

const CHANNEL_OPTIONS = [
  { label: 'Trực tiếp / Hotline', value: 'DIRECT' },
  { label: 'Fanpage Facebook', value: 'FACEBOOK' },
  { label: 'Zalo OA', value: 'ZALO' },
  { label: 'Website', value: 'WEBSITE' },
  { label: 'Khác', value: 'OTHER' }
]

const BOOKING_PAYMENT_METHOD_OPTIONS = [
  { label: BOOKING_PAYMENT_METHOD_LABELS[EBookingPaymentMethod.ONLINE], value: EBookingPaymentMethod.ONLINE },
  { label: BOOKING_PAYMENT_METHOD_LABELS[EBookingPaymentMethod.COUNTER], value: EBookingPaymentMethod.COUNTER }
]

// Chỉ dùng cho hiển thị, không tác động tới payload gửi lên API
const GUEST_GROUP_OPTIONS = [
  { label: 'Khách lẻ', value: 'INDIVIDUAL' },
  { label: 'Khách đoàn', value: 'GROUP' },
  { label: 'Khách công ty', value: 'CORPORATE' }
]

const STATUS_LABEL_BADGE: Record<string, { label: string; color: string }> = {
  PENDING: { label: 'Đơn xử lý', color: 'orange' },
  CONFIRMED: { label: 'Đơn xác nhận', color: 'green' },
  CHECKED_IN: { label: 'Đang lưu trú', color: 'blue' },
  CHECKED_OUT: { label: 'Hoàn thành', color: 'purple' },
  COMPLETED: { label: 'Hoàn thành', color: 'purple' },
  CANCELLED: { label: 'Đã hủy', color: 'default' }
}

const statusTag = (status: string) => {
  const cfg = STATUS_LABEL_BADGE[status] || { label: bookingStatusLabel(status), color: 'default' }
  return <Tag color={cfg.color}>{cfg.label}</Tag>
}

// Số khách của từng phòng trong bảng xếp phòng
interface IRoomGuestCount {
  adults: number
  children: number
  babies: number
}

interface IRoomLine {
  key: number
  roomTypeId: number | null
  roomCount: number
  roomIds: (number | null)[] // khi xếp phòng: độ dài = roomCount, null = dòng chưa chọn phòng
  roomGuests: IRoomGuestCount[] // số khách (NL/TE/EB) của từng phòng, độ dài = roomCount
}

const defaultRoomGuest = (): IRoomGuestCount => ({ adults: 0, children: 0, babies: 0 })

// Lọc bỏ slot trống (null) khỏi danh sách phòng đã chọn
const compactIds = (ids: (number | null)[]): number[] => ids.filter((x): x is number => typeof x === 'number')

// Đổi số dòng slot phòng: thu nhỏ thì ưu tiên xoá dòng trống, tăng thì thêm dòng trống
const resizeSlots = (ids: (number | null)[], count: number): (number | null)[] => {
  const next = [...ids]
  while (next.length > count) {
    const nullIdxs = next.map((v, i) => (v == null ? i : -1)).filter((i) => i >= 0)
    if (nullIdxs.length > 0) next.splice(nullIdxs[nullIdxs.length - 1], 1)
    else next.pop()
  }
  while (next.length < count) next.push(null)
  return next
}

const resizeGuests = (guests: IRoomGuestCount[], count: number): IRoomGuestCount[] => {
  const next = [...guests]
  while (next.length > count) next.pop()
  while (next.length < count) next.push(defaultRoomGuest())
  return next
}

// Rải đều tổng số khách vào n phòng (dư dồn vào các phòng đầu)
const distribute = (total: number, n: number): number[] => {
  if (n <= 0) return []
  const base = Math.floor(total / n)
  const rem = total % n
  return Array.from({ length: n }, (_, i) => base + (i < rem ? 1 : 0))
}

// Style cho các ô nhập trong bảng chọn hạng phòng / xếp phòng (theo mẫu PMS)
const bookingTableCss = `
  .cbm-qty-box { display: inline-flex; align-items: center; gap: 4px; border: 1px solid #d9d9d9; border-radius: 6px; padding: 0 10px; height: 32px; background: #fff; transition: border-color .2s, box-shadow .2s; }
  .cbm-qty-box:focus-within { border-color: #1677ff; box-shadow: 0 0 0 2px rgba(5, 145, 255, .1); }
  .cbm-qty-box .ant-input-number { width: 36px; }
  .cbm-qty-box .ant-input-number-input { padding: 0; height: 30px; text-align: right; }
  .cbm-qty-box .cbm-qty-total { color: #8c8c8c; white-space: nowrap; }
  .cbm-date-box { display: inline-flex; align-items: center; gap: 6px; border: 1px solid #d9d9d9; border-radius: 6px; padding: 0 10px; height: 32px; background: #fff; font-size: 13px; white-space: nowrap; }
`

const BookingFormModal: FC<BookingFormModalProps> = ({ open, bookingId, onClose, onSuccess }) => {
  const [form] = Form.useForm()
  const [loading, setLoading] = useState(false)
  const [roomTypes, setRoomTypes] = useState<IRoomTypeSummary[]>([])
  const [rooms, setRooms] = useState<IRoomOption[]>([])
  const [booking, setBooking] = useState<IBookingItem | null>(null)

  // State controls
  const [dateRange, setDateRange] = useState<[Dayjs | null, Dayjs | null]>([
    dayjs().startOf('day'),
    dayjs().startOf('day').add(1, 'day')
  ])
  const [isRoomAssigned, setIsRoomAssigned] = useState<boolean>(false)
  const [roomLines, setRoomLines] = useState<IRoomLine[]>([
    { key: 1, roomTypeId: null, roomCount: 1, roomIds: [], roomGuests: [defaultRoomGuest()] }
  ])

  // Staff/Sale options
  const [staffList, setStaffList] = useState<IUser[]>([])
  const [loadingStaff, setLoadingStaff] = useState(false)

  // Province / District options (esgoo.net API)
  const [provinceOptions, setProvinceOptions] = useState<{ id: string; name: string }[]>([])
  const [districtOptions, setDistrictOptions] = useState<{ id: string; name: string }[]>([])
  const [loadingProvince, setLoadingProvince] = useState(false)

  // Pricing (giá tự động lấy theo hạng phòng / quỹ phòng)
  const [surcharge, setSurcharge] = useState<number>(0)
  const [discountAmount, setDiscountAmount] = useState<number>(0)
  const [deposit, setDeposit] = useState<number>(0)

  // VAT & Invoicing
  const [isVatIncluded, setIsVatIncluded] = useState<boolean>(false)
  const [requireInvoice, setRequireInvoice] = useState<boolean>(false)

  const isEdit = !!bookingId
  const roomIdSeq = useRef(2)

  // ===================== LOAD REFERENCES ON OPEN =====================
  useEffect(() => {
    if (!open) return

    RoomTypeApi.getOptions()
      .then((res) => {
        const list = (res.data?.data || []).filter((rt) => rt.status === 'ACTIVE')
        setRoomTypes(list)
        if (list.length > 0) {
          setRoomLines((prev) => {
            if (prev.length === 1 && !prev[0].roomTypeId) {
              return [{ key: prev[0].key, roomTypeId: list[0].id, roomCount: 1, roomIds: [], roomGuests: [defaultRoomGuest()] }]
            }
            return prev
          })
        }
      })
      .catch(() => {})

    RoomApi.getOptions()
      .then((res) => {
        setRooms(res.data?.data || [])
      })
      .catch(() => {})

    setLoadingProvince(true)
    ProvinceApi.getProvinces()
      .then((res) => {
        if (res.data?.error === 0) {
          setProvinceOptions((res.data.data || []).map((p) => ({ id: p.id, name: p.full_name })))
        }
      })
      .catch(() => {})
      .finally(() => setLoadingProvince(false))

    setLoadingStaff(true)
    UserApi.getAll({ status: 1, pageSize: 100 })
      .then((res) => {
        const data = res.data?.data
        const users = Array.isArray(data) ? data : (data?.items || [])
        const staff = users.filter(
          (u: IUser) => u.status === 1 && !u.roles?.some((r) => r.code === 'SUPER_ADMIN')
        )
        setStaffList(staff)
      })
      .catch(() => {})
      .finally(() => setLoadingStaff(false))
  }, [open])

  // ===================== LOAD BOOKING FOR EDIT =====================
  useEffect(() => {
    if (!open || !bookingId) return
    BookingApi.getById(bookingId)
      .then((res) => {
        if (res.data?.status === 200 && res.data.data) {
          const b = res.data.data
          setBooking(b)

          form.setFieldsValue({
            customerName: b.customerName,
            customerEmail: b.customerEmail || undefined,
            customerPhone: b.customerPhone || undefined,
            customerAddress: b.customerAddress || undefined,
            channel: b.channel || 'DIRECT',
            saleStaff: b.saleStaff || undefined,
            customerProvince: undefined,
            customerDistrict: undefined,
            adultCount: b.adultCount || 1,
            childCount: b.childCount || 0,
            paymentMethod: b.paymentMethod || EBookingPaymentMethod.COUNTER,
            specialRequest: b.specialRequest || undefined,
            internalNote: b.internalNote || undefined,
            invoiceInfo: b.invoiceInfo || undefined,
            vatInvoiceCode: b.vatInvoiceCode || undefined,
            guestGroup: 'INDIVIDUAL'
          })

          setDateRange([dayjs(b.checkInDate).startOf('day'), dayjs(b.checkOutDate).startOf('day')])
          setIsRoomAssigned(b.isRoomAssigned)
          setIsVatIncluded(b.isVatIncluded)
          setRequireInvoice(b.requireInvoice)
          setSurcharge(b.surcharge || 0)
          setDiscountAmount(b.discountAmount || 0)
          setDeposit(b.deposit || 0)

          // Tái tạo danh sách hạng phòng từ booking
          if (b.isRoomAssigned && b.bookingRooms && b.bookingRooms.length > 0) {
            const grouped = new Map<number, number[]>()
            b.bookingRooms.forEach((br) => {
              const tid = br.roomTypeId || 0
              if (!grouped.has(tid)) grouped.set(tid, [])
              grouped.get(tid)!.push(br.roomId)
            })
            const lines: IRoomLine[] = Array.from(grouped.entries()).map(([tid, ids], i) => ({
              key: i + 1,
              roomTypeId: tid || null,
              roomCount: ids.length,
              roomIds: [...ids],
              roomGuests: ids.map(() => defaultRoomGuest())
            }))
            // Rải đều số khách của booking vào các phòng để tổng NL/TE/EB không đổi khi lưu lại
            const totalSlots = lines.reduce((s, l) => s + l.roomCount, 0)
            if (totalSlots > 0) {
              const distAdults = distribute(b.adultCount || 1, totalSlots)
              const distChildren = distribute(b.childCount || 0, totalSlots)
              const distBabies = distribute(b.babyCount || 0, totalSlots)
              let slotIdx = 0
              lines.forEach((l) => {
                l.roomGuests = l.roomGuests.map(() => {
                  const g = { adults: distAdults[slotIdx], children: distChildren[slotIdx], babies: distBabies[slotIdx] }
                  slotIdx += 1
                  return g
                })
              })
            }
            roomIdSeq.current = lines.length + 1
            setRoomLines(lines)
          } else {
            const lines: IRoomLine[] = [
              {
                key: 1,
                roomTypeId: b.roomTypeId || b.bookingRooms?.[0]?.roomTypeId || null,
                roomCount: b.roomCount || 1,
                roomIds: [],
                roomGuests: resizeGuests([], b.roomCount || 1)
              }
            ]
            roomIdSeq.current = 2
            setRoomLines(lines)
          }
        }
      })
      .catch((err) => {
        notify({
          type: ENotify.ERROR,
          message: err?.response?.data?.message || 'Không thể tải thông tin đơn đặt phòng'
        })
      })
  }, [open, bookingId, form])

  // ===================== RESET STATE (CREATE) =====================
  useEffect(() => {
    if (!open || bookingId) return
    setBooking(null)
    form.resetFields()
    form.setFieldsValue({
      adultCount: 1,
      childCount: 0,
      channel: 'DIRECT',
      paymentMethod: EBookingPaymentMethod.COUNTER,
      customerCountry: 'Việt Nam',
      guestGroup: 'INDIVIDUAL'
    })
    setDateRange([dayjs().startOf('day'), dayjs().startOf('day').add(1, 'day')])
    setIsRoomAssigned(false)
    setRoomLines([{ key: 1, roomTypeId: roomTypes[0]?.id || null, roomCount: 1, roomIds: [], roomGuests: [defaultRoomGuest()] }])
    roomIdSeq.current = 2
    setSurcharge(0)
    setDiscountAmount(0)
    setDeposit(0)
    setIsVatIncluded(false)
    setRequireInvoice(false)
  }, [open, bookingId, form])

  // ===================== CALCULATIONS =====================
  // Tổng số phòng & các roomId đã chọn
  const totalRoomCount = useMemo(() => {
    return roomLines.reduce((sum, l) => sum + (isRoomAssigned ? compactIds(l.roomIds).length : l.roomCount || 1), 0)
  }, [roomLines, isRoomAssigned])

  const allSelectedRoomIds = useMemo(() => {
    return roomLines.flatMap((l) => compactIds(l.roomIds))
  }, [roomLines])

  // Tổng số khách cộng dồn từ từng phòng trong bảng xếp phòng
  const guestTotals = useMemo(() => {
    return roomLines.reduce(
      (acc, l) => ({
        adults: acc.adults + l.roomGuests.reduce((s, g) => s + (g.adults || 0), 0),
        children: acc.children + l.roomGuests.reduce((s, g) => s + (g.children || 0), 0),
        babies: acc.babies + l.roomGuests.reduce((s, g) => s + (g.babies || 0), 0)
      }),
      { adults: 0, children: 0, babies: 0 }
    )
  }, [roomLines])

  // Khi xếp phòng: tổng Người lớn / Trẻ em ở card khách hàng = cộng dồn từng phòng (không cho sửa tay)
  useEffect(() => {
    if (!open || !isRoomAssigned) return
    form.setFieldsValue({ adultCount: guestTotals.adults, childCount: guestTotals.children })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [guestTotals, isRoomAssigned, open])

  // Giá hiển thị theo từng dòng hạng phòng
  const [linePrices, setLinePrices] = useState<Record<number, { unitPrice: number; totalPrice: number }>>({})

  // Chữ ký các yếu tố ảnh hưởng giá — tránh gọi lại preview khi chỉ đổi số khách/phòng từng dòng
  const linePriceSig = roomLines.map((l) => `${l.roomTypeId}:${l.roomCount}`).join('|')

  useEffect(() => {
    if (!open || !dateRange[0] || !dateRange[1]) return

    const timer = setTimeout(() => {
      const results: Record<number, { unitPrice: number; totalPrice: number }> = {}
      const tasks = roomLines
        .filter((l) => l.roomTypeId)
        .map((l) => {
          const count = l.roomCount || 1
          return BookingApi.previewPrice({
            roomTypeId: l.roomTypeId!,
            checkInDate: dateRange[0]!.format('YYYY-MM-DD'),
            checkOutDate: dateRange[1]!.format('YYYY-MM-DD'),
            roomCount: count
          })
            .then((res) => {
              results[l.key] = {
                unitPrice: res.data?.data?.unitPrice || 0,
                totalPrice: res.data?.data?.totalPrice || 0
              }
            })
            .catch(() => {})
        })
      Promise.all(tasks).then(() => setLinePrices(results))
    }, 300)

    return () => clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [linePriceSig, dateRange, open])

  const roomTotalPrice = useMemo(() => {
    return Object.values(linePrices).reduce((sum, p) => sum + (p.totalPrice || 0), 0)
  }, [linePrices])

  const totalPrice = useMemo(() => {
    return roomTotalPrice + (surcharge || 0)
  }, [roomTotalPrice, surcharge])

  const payableAmount = useMemo(() => {
    return Math.max(0, totalPrice - (discountAmount || 0))
  }, [totalPrice, discountAmount])

  const remainingAmount = useMemo(() => {
    return Math.max(0, payableAmount - (deposit || 0))
  }, [payableAmount, deposit])

  const formatMoney = (val: number) => `${Math.round(val || 0).toLocaleString('en-US')}đ`

  const numberInputProps = {
    formatter: (value: any) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ','),
    parser: (value: any) => Number(value?.replace(/[^\d]/g, '') || 0)
  }

  // ===================== ROOM LINES HELPERS =====================
  const typeNameOf = (roomTypeId: number | null) =>
    roomTypes.find((rt) => rt.id === roomTypeId)?.name || 'Chưa chọn hạng'

  const roomsForType = (roomTypeId: number | null) =>
    rooms.filter((r) => roomTypeId && r.roomTypeId === roomTypeId)

  // Các hạng phòng đang được chọn (hiển thị trên multi-select)
  const selectedRoomTypeIds = roomLines.filter((l) => l.roomTypeId).map((l) => l.roomTypeId as number)

  // Chọn/bỏ chọn hạng phòng bằng multi-select: thêm dòng mới hoặc xoá dòng tương ứng
  const handleRoomTypesChange = (typeIds: number[]) => {
    setRoomLines((prev) => {
      const kept = prev.filter((l) => l.roomTypeId && typeIds.includes(l.roomTypeId))
      const added = typeIds
        .filter((id) => !prev.some((l) => l.roomTypeId === id))
        .map((id) => ({
          key: roomIdSeq.current++,
          roomTypeId: id,
          roomCount: 1,
          roomIds: [],
          roomGuests: [defaultRoomGuest()]
        }))
      const next = [...kept, ...added]
      return next.length > 0
        ? next
        : [{ key: roomIdSeq.current++, roomTypeId: null, roomCount: 1, roomIds: [], roomGuests: [defaultRoomGuest()] }]
    })
  }

  // Đổi S/Lượng: đồng bộ số dòng xếp phòng & số ô khách theo
  const handleRoomCountChange = (key: number, count: number) => {
    setRoomLines((prev) =>
      prev.map((l) => (l.key === key
        ? {
            ...l,
            roomCount: count,
            roomIds: isRoomAssigned ? resizeSlots(l.roomIds, count) : l.roomIds,
            roomGuests: resizeGuests(l.roomGuests, count)
          }
        : l)))
  }

  // Options cho dropdown phòng của 1 dòng: khoá phòng đã chọn ở dòng/hạng khác, giữ lại phòng của chính dòng đó
  const roomOptionsForSlot = (line: IRoomLine, slotIdx: number) => {
    const currentId = line.roomIds[slotIdx] ?? null
    return roomsForType(line.roomTypeId).map((r) => ({
      value: r.id,
      label: `${r.roomNumber || r.roomName || r.id}`,
      disabled:
        (r.status !== 'AVAILABLE' && r.status !== 'RESERVED' && r.id !== currentId) ||
        (allSelectedRoomIds.includes(r.id) && r.id !== currentId),
      title: `${r.roomName ? `(${r.roomName}) ` : ''}${r.floor ? `- Tầng ${r.floor} ` : ''}[${roomStatusLabel(r.status)}]`
    }))
  }

  // Chọn/đổi phòng cho 1 dòng; nếu phòng đang được giữ ở dòng khác thì gỡ ra để tránh trùng
  const onChangeRoomSlot = (key: number, slotIdx: number, roomId: number | null) => {
    setRoomLines((prev) =>
      prev.map((l) => {
        if (l.key === key) {
          const slots = [...l.roomIds]
          while (slots.length < l.roomCount) slots.push(null)
          slots[slotIdx] = roomId
          return { ...l, roomIds: slots }
        }
        if (roomId == null) return l
        return { ...l, roomIds: l.roomIds.map((id) => (id === roomId ? null : id)) }
      })
    )
  }

  // Đổi số khách (NL/TE/EB) của từng phòng
  const onChangeRoomGuest = (key: number, slotIdx: number, field: 'adults' | 'children' | 'babies', value: number) => {
    setRoomLines((prev) =>
      prev.map((l) => {
        if (l.key !== key) return l
        const roomGuests = l.roomGuests.map((g, i) => (i === slotIdx ? { ...g, [field]: Math.max(0, value || 0) } : g))
        return { ...l, roomGuests }
      })
    )
  }

  // Bật/tắt xếp phòng
  const handleAssignToggle = (checked: boolean) => {
    setIsRoomAssigned(checked)
    if (checked) {
      // Mở đủ slot theo S/Lượng và rải đều số khách hiện có vào từng phòng
      const adultTotal = Number(form.getFieldValue('adultCount')) || 1
      const childTotal = Number(form.getFieldValue('childCount')) || 0
      setRoomLines((prev) => {
        const withSlots = prev.map((l) => ({
          ...l,
          roomIds: resizeSlots(l.roomIds, l.roomCount),
          roomGuests: resizeGuests(l.roomGuests, l.roomCount)
        }))
        const totalSlots = withSlots.reduce((s, l) => s + l.roomCount, 0)
        if (totalSlots === 0) return withSlots
        const distAdults = distribute(adultTotal, totalSlots)
        const distChildren = distribute(childTotal, totalSlots)
        let slotIdx = 0
        return withSlots.map((l) => ({
          ...l,
          roomGuests: l.roomGuests.map(() => {
            const g = { adults: distAdults[slotIdx], children: distChildren[slotIdx], babies: 0 }
            slotIdx += 1
            return g
          })
        }))
      })
    } else {
      // Gom toàn bộ về 1 dòng (backend chỉ lưu 1 loại khi chưa xếp phòng)
      const firstType = roomLines.find((l) => l.roomTypeId)?.roomTypeId || null
      const total = roomLines.reduce((s, l) => s + (compactIds(l.roomIds).length || l.roomCount || 0), 0)
      setRoomLines([{ key: 1, roomTypeId: firstType, roomCount: total || 1, roomIds: [], roomGuests: resizeGuests([], total || 1) }])
      roomIdSeq.current = 2
    }
  }

  // ===================== PROVINCE CASCADING =====================
  const onProvinceChange = (provinceId: string) => {
    setDistrictOptions([])
    if (!provinceId) return
    ProvinceApi.getDistricts(provinceId)
      .then((res) => {
        if (res.data?.error === 0) {
          setDistrictOptions((res.data.data || []).map((d) => ({ id: d.id, name: d.full_name })))
        }
      })
      .catch(() => {})
  }

  // ===================== SUBMIT =====================
  const buildBasePayload = (values: any) => {
    const email = values.customerEmail?.trim() || undefined
    const phone = values.customerPhone?.trim() || undefined
    const address = [
      values.customerAddress?.trim(),
      values.customerDistrict,
      values.customerProvince
    ]
      .filter(Boolean)
      .join(', ')

    const roomLinesPayload = roomLines
      .filter((l) => l.roomTypeId)
      .map((l) => ({
        roomTypeId: l.roomTypeId,
        roomCount: isRoomAssigned ? (compactIds(l.roomIds).length || 1) : (l.roomCount || 1),
        roomIds: isRoomAssigned ? compactIds(l.roomIds) : []
      }))

    const payload: Record<string, any> = {
      customerName: values.customerName?.trim(),
      customerEmail: email,
      customerPhone: phone,
      customerAddress: address || undefined,
      channel: values.channel || 'DIRECT',
      saleStaff: values.saleStaff?.trim() || undefined,
      checkInDate: dateRange[0]!.format('YYYY-MM-DD'),
      checkOutDate: dateRange[1]!.format('YYYY-MM-DD'),
      adultCount: values.adultCount || 1,
      childCount: values.childCount || 0,
      babyCount: isRoomAssigned ? guestTotals.babies : 0,
      roomTypeId: roomLinesPayload[0]?.roomTypeId || undefined,
      roomCount: totalRoomCount || 1,
      isRoomAssigned,
      unitPrice: 0,
      surcharge: surcharge || 0,
      discountAmount: discountAmount || 0,
      deposit: deposit || 0,
      paymentMethod: values.paymentMethod || EBookingPaymentMethod.COUNTER,
      requireInvoice,
      isVatIncluded,
      invoiceInfo: values.invoiceInfo?.trim() || undefined,
      vatInvoiceCode: values.vatInvoiceCode?.trim() || undefined,
      specialRequest: values.specialRequest?.trim() || undefined,
      internalNote: values.internalNote?.trim() || undefined,
      note: values.note?.trim() || undefined,
      roomIds: isRoomAssigned ? allSelectedRoomIds : [],
      roomLines: roomLinesPayload
    }
    return payload
  }

  const handleCreate = async () => {
    if (!dateRange[0] || !dateRange[1]) {
      notify({ type: ENotify.WARNING, message: 'Vui lòng chọn ngày nhận và trả phòng' })
      return
    }
    if (isRoomAssigned && allSelectedRoomIds.length === 0) {
      notify({ type: ENotify.WARNING, message: 'Vui lòng chọn ít nhất 1 phòng thực tế' })
      return
    }
    if (!roomLines.some((l) => l.roomTypeId)) {
      notify({ type: ENotify.WARNING, message: 'Vui lòng chọn ít nhất 1 hạng phòng' })
      return
    }

    try {
      setLoading(true)
      const values = await form.validateFields()
      const email = values.customerEmail?.trim() || undefined
      const phone = values.customerPhone?.trim() || undefined

      let customerId: number
      const customerRes = await CustomerApi.findOrCreate(email, phone)
      if (customerRes.data?.status === 200 && customerRes.data.data) {
        customerId = customerRes.data.data.id
      } else if (booking?.customerId) {
        customerId = booking.customerId
      } else {
        notify({ type: ENotify.ERROR, message: 'Không thể tìm/tạo khách hàng' })
        return
      }

      const payload: IBookingCreateRequest = {
        customerId,
        ...(buildBasePayload(values) as IBookingCreateRequest)
      }
      const res = await BookingApi.create(payload)
      if (res.data?.status === 201 || res.data?.status === 200) {
        notify({
          type: ENotify.SUCCESS,
          message: isRoomAssigned
            ? 'Tạo đơn đặt phòng thành công (Đơn xác nhận)'
            : 'Tạo đơn đặt phòng thành công (Đơn xử lý - chưa xếp phòng)'
        })
        onSuccess()
        onClose()
      } else {
        notify({ type: ENotify.ERROR, message: res.data?.message || 'Có lỗi xảy ra' })
      }
    } catch (err: any) {
      notify({ type: ENotify.ERROR, message: err?.response?.data?.message || 'Có lỗi xảy ra khi Tạo đơn đặt phòng' })
    } finally {
      setLoading(false)
    }
  }

  const handleUpdate = async () => {
    if (!dateRange[0] || !dateRange[1]) {
      notify({ type: ENotify.WARNING, message: 'Vui lòng chọn ngày nhận và trả phòng' })
      return
    }
    if (isRoomAssigned && allSelectedRoomIds.length === 0) {
      notify({ type: ENotify.WARNING, message: 'Vui lòng chọn ít nhất 1 phòng thực tế' })
      return
    }
    if (!roomLines.some((l) => l.roomTypeId)) {
      notify({ type: ENotify.WARNING, message: 'Vui lòng chọn ít nhất 1 hạng phòng' })
      return
    }

    try {
      setLoading(true)
      const values = await form.validateFields()
      const payload: IBookingUpdateRequest = {
        ...(buildBasePayload(values) as IBookingUpdateRequest),
        customerId: booking?.customerId || undefined
      }
      const res = await BookingApi.update(bookingId!, payload)
      if (res.data?.status === 200) {
        notify({ type: ENotify.SUCCESS, message: 'Đã lưu thay đổi đơn đặt phòng' })
        onSuccess()
        const fresh = res.data.data
        if (fresh) {
          setBooking(fresh)
        }
      } else {
        notify({ type: ENotify.ERROR, message: res.data?.message || 'Có lỗi xảy ra' })
      }
    } catch (err: any) {
      notify({ type: ENotify.ERROR, message: err?.response?.data?.message || 'Có lỗi xảy ra khi lưu thay đổi' })
    } finally {
      setLoading(false)
    }
  }

  // ===================== QUICK ACTIONS (edit) =====================
  const runQuickAction = async (
    action: 'CONFIRM' | 'CHECK_IN' | 'CHECK_OUT' | 'CANCEL' | 'DELETE'
  ) => {
    if (!booking) return
    try {
      setLoading(true)
      let ok = false
      let message = ''
      if (action === 'DELETE') {
        const res = await BookingApi.remove(booking.id)
        ok = res.data?.status === 200
        message = ok ? 'Đã xóa đơn đặt phòng' : (res.data?.message || 'Có lỗi xảy ra')
        if (ok) {
          onSuccess()
          onClose()
        }
      } else if (action === 'CANCEL') {
        const res = await BookingApi.cancel(booking.id)
        ok = res.data?.status === 200
        message = ok ? 'Đã hủy đơn đặt phòng' : (res.data?.message || 'Có lỗi xảy ra')
      } else if (action === 'CONFIRM') {
        const res = await BookingApi.confirm(booking.id, {})
        ok = res.data?.status === 200
        message = ok ? 'Đã xác nhận đơn đặt phòng' : (res.data?.message || 'Có lỗi xảy ra')
      } else {
        const target = action === 'CHECK_IN' ? 'CHECKED_IN' : 'CHECKED_OUT'
        const res = await BookingApi.updateStatus(booking.id, target)
        ok = res.data?.status === 200
        message = ok
          ? (action === 'CHECK_IN' ? 'Đã nhận phòng' : 'Đã trả phòng')
          : (res.data?.message || 'Có lỗi xảy ra')
      }

      if (ok) {
        notify({ type: ENotify.SUCCESS, message: `${message} ${booking.bookingCode}` })
        onSuccess()
        const fresh = await BookingApi.getById(booking.id)
        if (fresh.data?.data) {
          setBooking(fresh.data.data)
        }
      } else {
        notify({ type: ENotify.ERROR, message })
      }
    } catch (err: any) {
      notify({ type: ENotify.ERROR, message: err?.response?.data?.message || 'Có lỗi xảy ra' })
    } finally {
      setLoading(false)
    }
  }

  // ===================== CUSTOM STYLE HELPERS =====================
  const sectionTitle = (icon: React.ReactNode, text: string) => (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 600, fontSize: 15, color: '#1f1f1f', marginBottom: 14 }}>
      <span style={{ display: 'inline-flex', width: 26, height: 26, borderRadius: 8, background: '#e6f0ff', color: '#1677ff', alignItems: 'center', justifyContent: 'center' }}>
        {icon}
      </span>
      {text}
    </div>
  )

  const summaryRow = (label: string, value: string, valueStyle?: React.CSSProperties) => (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '7px 0' }}>
      <span style={{ color: '#8c8c8c', fontSize: 13 }}>{label}</span>
      <span style={{ fontWeight: 600, fontSize: 14, color: '#1f1f1f', ...valueStyle }}>{value}</span>
    </div>
  )

  // Style dùng chung cho 2 bảng chọn hạng phòng / xếp phòng (theo mẫu PMS)
  const thStyle: React.CSSProperties = { padding: '9px 12px', fontWeight: 600, fontSize: 13, textAlign: 'center', borderBottom: '1px solid #e8e8e8', borderRight: '1px solid #f0f0f0', background: '#fff', whiteSpace: 'nowrap' }
  const tdStyle: React.CSSProperties = { padding: '8px 12px', borderBottom: '1px solid #f0f0f0', borderRight: '1px solid #f0f0f0', textAlign: 'center', verticalAlign: 'middle', fontSize: 13 }

  const canConfirm = booking?.status === 'PENDING'
  const canCheckIn = booking?.status === 'CONFIRMED'
  const canCheckOut = booking?.status === 'CHECKED_IN'
  const canCancel = !!booking && booking.status !== 'CANCELLED' && booking.status !== 'CHECKED_OUT'
  const canDelete = !!booking && booking.status !== 'CHECKED_IN'
  const lockRoomsAndDates = isEdit && booking?.status === 'CHECKED_IN'

  return (
    <Modal
      open={open}
      title={
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ display: 'inline-flex', width: 32, height: 32, borderRadius: 8, background: '#1677ff', color: '#fff', alignItems: 'center', justifyContent: 'center' }}>
            <CalendarOutlined/>
          </span>
          <span style={{ fontSize: 17, fontWeight: 700 }}>
            {isEdit ? 'Chỉnh sửa đơn đặt phòng' : 'Tạo đơn đặt phòng'}
          </span>
          {isEdit && booking && statusTag(booking.status)}
        </div>
      }
      width={1180}
      style={{ top: 20 }}
      footer={null}
      onCancel={onClose}
      destroyOnClose
      styles={{ body: { background: '#f5f7fa', padding: '20px 24px', borderRadius: '0 0 8px 8px' } }}
    >
      <Form
        form={form}
        layout="vertical"
        initialValues={{
          adultCount: 1,
          childCount: 0,
          channel: 'DIRECT',
          paymentMethod: EBookingPaymentMethod.COUNTER,
          customerCountry: 'Việt Nam',
          guestGroup: 'INDIVIDUAL'
        }}
      >
        {lockRoomsAndDates && (
          <div
            style={{
              background: '#fff1f0',
              border: '1px solid #ffa39e',
              borderRadius: 8,
              padding: '10px 14px',
              color: '#cf1322',
              fontSize: 13,
              fontWeight: 500,
              marginBottom: 16
            }}
          >
            Quý khách đang lưu trú — thông tin phòng & thời gian không thể chỉnh sửa. Chỉ chỉnh sửa thông tin khách, ghi chú hoặc xuất hóa đơn.
          </div>
        )}
        <style>{bookingTableCss}</style>
        <Row gutter={20}>
          {/* ============ CỘT TRÁI ============ */}
          <Col span={16}>
            {/* Phòng & thời gian */}
            <div style={{ background: '#fff', borderRadius: 12, padding: '20px 22px', boxShadow: '0 1px 3px rgba(0,0,0,0.06)', marginBottom: 16 }}>
              {sectionTitle(<HomeOutlined/>, 'Phòng & thời gian lưu trú')}
              <Row gutter={16}>
                <Col span={10}>
                  <Form.Item label="Ngày nhận/trả phòng" required>
                    <DatePicker.RangePicker
                      style={{ width: '100%' }}
                      value={dateRange}
                      format="DD/MM/YYYY"
                      allowClear={false}
                      disabled={lockRoomsAndDates}
                      onChange={(val) => {
                        if (val && val[0] && val[1]) setDateRange([val[0], val[1]])
                      }}
                    />
                  </Form.Item>
                </Col>
                <Col span={14}>
                  <Form.Item label="Chọn một hoặc nhiều hạng phòng" required>
                    <Select
                      mode="multiple"
                      showSearch
                      optionFilterProp="label"
                      style={{ width: '100%' }}
                      placeholder="Chọn một hoặc nhiều hạng phòng"
                      value={selectedRoomTypeIds}
                      disabled={lockRoomsAndDates}
                      onChange={(vals) => handleRoomTypesChange(vals as number[])}
                      options={roomTypes.map((rt) => ({ label: rt.name, value: rt.id }))}
                    />
                  </Form.Item>
                </Col>
              </Row>

              {/* Bảng hạng phòng đã chọn: loại giá / số lượng / giá bán / thành tiền */}
              <div style={{ border: '1px solid #e8e8e8', borderRadius: 8, overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', background: '#fff' }}>
                  <thead>
                    <tr>
                      <th style={{ ...thStyle, textAlign: 'left' }}>Hạng phòng</th>
                      <th style={{ ...thStyle, width: 160 }}>Loại giá bán</th>
                      <th style={{ ...thStyle, width: 110 }}>S/Lượng</th>
                      <th style={{ ...thStyle, width: 130 }}>Giá bán (đ)</th>
                      <th style={{ ...thStyle, width: 130, borderRight: 'none' }}>Thành tiền (đ)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {roomLines.map((line) => {
                      const price = linePrices[line.key]
                      const totalOfType = roomsForType(line.roomTypeId).length
                      return (
                        <tr key={line.key}>
                          <td style={{ ...tdStyle, textAlign: 'left', fontWeight: 500 }}>
                            {typeNameOf(line.roomTypeId)}
                          </td>
                          <td style={tdStyle}>
                            <Select
                              size="small"
                              style={{ width: 130 }}
                              value="WALK_IN"
                              options={[{ value: 'WALK_IN', label: 'Giá Walk-in' }]}
                            />
                          </td>
                          <td style={tdStyle}>
                            <div className="cbm-qty-box">
                              <InputNumber
                                min={1}
                                max={Math.max(totalOfType, 1)}
                                value={line.roomCount}
                                disabled={lockRoomsAndDates}
                                onChange={(val) => handleRoomCountChange(line.key, val || 1)}
                                variant="borderless"
                                controls={false}
                              />
                              <span className="cbm-qty-total">/ {totalOfType}</span>
                            </div>
                          </td>
                          <td style={tdStyle}>
                            <span style={{ color: '#1677ff', fontWeight: 600 }}>
                              {price ? price.unitPrice.toLocaleString('en-US') : '...'}
                            </span>
                          </td>
                          <td style={{ ...tdStyle, borderRight: 'none', textAlign: 'right', fontWeight: 600 }}>
                            {price ? price.totalPrice.toLocaleString('en-US') : '...'}
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
              <div style={{ fontSize: 12, color: '#8c8c8c', marginTop: 8 }}>
                Ghi chú: Giá bán là giá mỗi đêm của 1 phòng. Thành tiền = Giá bán × Số đêm × S/Lượng. Bỏ chọn hạng phòng bằng dấu × trên thẻ phía trên.
              </div>

              {/* Xếp phòng */}
              <div style={{ marginTop: 12 }}>
                <Checkbox
                  checked={isRoomAssigned}
                  disabled={lockRoomsAndDates}
                  onChange={(e) => handleAssignToggle(e.target.checked)}
                  style={{ fontWeight: 600 }}
                >
                  Xếp phòng
                </Checkbox>
              </div>
              {isRoomAssigned && (
                <div style={{ marginTop: 10, border: '1px solid #e8e8e8', borderRadius: 8, overflow: 'hidden' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', background: '#fff' }}>
                    <thead>
                      <tr>
                        <th style={{ ...thStyle, textAlign: 'left' }}>Hạng phòng</th>
                        <th style={{ ...thStyle, width: 44 }}>SL</th>
                        <th style={thStyle}>Nhận - Trả phòng</th>
                        <th style={{ ...thStyle, width: 110 }}>Phòng</th>
                        <th style={{ ...thStyle, width: 58 }} title="Người lớn">NL</th>
                        <th style={{ ...thStyle, width: 58 }} title="Trẻ em">TE</th>
                        <th style={{ ...thStyle, width: 58, borderRight: 'none' }} title="Em bé">EB</th>
                      </tr>
                    </thead>
                    <tbody>
                      {roomLines.map((line) =>
                        Array.from({ length: Math.max(line.roomCount, 1) }).map((_, slotIdx) => {
                          const guest = line.roomGuests[slotIdx] || defaultRoomGuest()
                          const slotRoomId = line.roomIds[slotIdx] ?? null
                          return (
                            <tr key={`${line.key}-${slotIdx}`}>
                              {slotIdx === 0 && (
                                <td rowSpan={Math.max(line.roomCount, 1)} style={{ ...tdStyle, textAlign: 'left', fontWeight: 600 }}>
                                  {typeNameOf(line.roomTypeId)}
                                </td>
                              )}
                              {slotIdx === 0 && (
                                <td rowSpan={Math.max(line.roomCount, 1)} style={tdStyle}>
                                  {line.roomCount}
                                </td>
                              )}
                              <td style={tdStyle}>
                                <div className="cbm-date-box">
                                  <span>{dateRange[0]?.format('DD/MM/YY')} 14:00</span>
                                  <span style={{ color: '#bfbfbf' }}>→</span>
                                  <span>{dateRange[1]?.format('DD/MM/YY')} 12:00</span>
                                  <CalendarOutlined style={{ color: '#8c8c8c' }}/>
                                </div>
                              </td>
                              <td style={tdStyle}>
                                <Select
                                  size="small"
                                  style={{ width: '100%' }}
                                  placeholder="Chọn"
                                  allowClear
                                  showSearch
                                  optionFilterProp="label"
                                  value={slotRoomId ?? undefined}
                                  disabled={lockRoomsAndDates}
                                  options={roomOptionsForSlot(line, slotIdx)}
                                  onChange={(val) => onChangeRoomSlot(line.key, slotIdx, (val as number) ?? null)}
                                />
                              </td>
                              <td style={tdStyle}>
                                <InputNumber
                                  size="small"
                                  min={0}
                                  max={30}
                                  value={guest.adults}
                                  disabled={lockRoomsAndDates}
                                  onChange={(val) => onChangeRoomGuest(line.key, slotIdx, 'adults', val || 0)}
                                  style={{ width: 54 }}
                                />
                              </td>
                              <td style={tdStyle}>
                                <InputNumber
                                  size="small"
                                  min={0}
                                  max={30}
                                  value={guest.children}
                                  disabled={lockRoomsAndDates}
                                  onChange={(val) => onChangeRoomGuest(line.key, slotIdx, 'children', val || 0)}
                                  style={{ width: 54 }}
                                />
                              </td>
                              <td style={{ ...tdStyle, borderRight: 'none' }}>
                                <InputNumber
                                  size="small"
                                  min={0}
                                  max={10}
                                  value={guest.babies}
                                  disabled={lockRoomsAndDates}
                                  onChange={(val) => onChangeRoomGuest(line.key, slotIdx, 'babies', val || 0)}
                                  style={{ width: 54 }}
                                />
                              </td>
                            </tr>
                          )
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              )}
              <div style={{ fontSize: 12, color: '#bfbfbf', fontStyle: 'italic', marginTop: 8 }}>
                {isRoomAssigned
                  ? 'Ghi chú: NL = Người lớn, TE = Trẻ em, EB = Em bé. Phòng đã chọn ở dòng này sẽ không chọn được ở dòng khác. Giờ nhận/trả mặc định 14:00 - 12:00.'
                  : 'Ghi chú: Chưa xếp phòng, đơn sẽ ở trạng thái Đơn xử lý (PENDING).'}
              </div>
            </div>

            {/* Thông tin khách hàng */}
            <div style={{ background: '#fff', borderRadius: 12, padding: '20px 22px', boxShadow: '0 1px 3px rgba(0,0,0,0.06)', marginBottom: 16 }}>
              {sectionTitle(<UserOutlined/>, 'Thông tin khách hàng')}

              <Row gutter={16}>
                <Col span={8}>
                  <Form.Item name="adultCount" label="Người lớn" required>
                    <InputNumber min={1} max={99} disabled={isRoomAssigned} style={{ width: '100%' }}/>
                  </Form.Item>
                </Col>
                <Col span={8}>
                  <Form.Item name="childCount" label="Trẻ em">
                    <InputNumber min={0} max={99} disabled={isRoomAssigned} style={{ width: '100%' }}/>
                  </Form.Item>
                </Col>
                <Col span={8}>
                  <Form.Item label="Em bé">
                    <InputNumber min={0} max={30} value={isRoomAssigned ? guestTotals.babies : 0} disabled style={{ width: '100%' }}/>
                  </Form.Item>
                </Col>
              </Row>

              <Row gutter={16}>
                <Col span={8}>
                  <Form.Item
                    name="customerName"
                    label="Khách lưu trú"
                    rules={[{ required: true, message: 'Vui lòng nhập tên khách' }]}
                  >
                    <Input placeholder="Khách lưu trú" maxLength={150}/>
                  </Form.Item>
                </Col>
                <Col span={8}>
                  <Form.Item name="customerPhone" label="Số điện thoại" rules={[{ required: true, message: 'Vui lòng nhập SĐT' }]}>
                    <Input placeholder="Số điện thoại" maxLength={20}/>
                  </Form.Item>
                </Col>
                <Col span={8}>
                  <Form.Item name="customerEmail" label="Email khách lưu trú">
                    <Input placeholder="Email" maxLength={150}/>
                  </Form.Item>
                </Col>
              </Row>

              <Row gutter={16}>
                <Col span={8}>
                  <Form.Item name="customerCountry" label="Quốc gia" rules={[{ required: true, message: 'Vui lòng chọn quốc gia' }]}>
                    <Input placeholder="Quốc gia" maxLength={100} defaultValue="Việt Nam"/>
                  </Form.Item>
                </Col>
                <Col span={8}>
                  <Form.Item
                    name="customerProvince"
                    label="Tỉnh/TP"
                    rules={isEdit ? [] : [{ required: true, message: 'Vui lòng chọn tỉnh/thành' }]}
                  >
                    <Select
                      showSearch
                      allowClear
                      loading={loadingProvince}
                      placeholder="Chọn Tỉnh/TP (gõ để tìm kiếm)"
                      optionFilterProp="label"
                      onSelect={onProvinceChange}
                      options={provinceOptions.map((p) => ({ label: p.name, value: p.name }))}
                    />
                  </Form.Item>
                </Col>
                <Col span={8}>
                  <Form.Item name="customerDistrict" label="Quận/Huyện">
                    <Select
                      showSearch
                      allowClear
                      placeholder="Chọn Quận/Huyện (tùy chọn)"
                      optionFilterProp="label"
                      disabled={districtOptions.length === 0}
                      options={districtOptions.map((d) => ({ label: d.name, value: d.name }))}
                    />
                  </Form.Item>
                </Col>
              </Row>

              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item name="customerAddress" label="Địa chỉ chi tiết">
                    <Input placeholder="Số nhà, đường, xã/phường..." maxLength={250}/>
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item name="guestGroup" label="Nhóm khách" rules={[{ required: true, message: 'Vui lòng chọn nhóm khách' }]}>
                    <Select options={GUEST_GROUP_OPTIONS} placeholder="Nhóm khách"/>
                  </Form.Item>
                </Col>
              </Row>
            </div>

            {/* Thông tin booking */}
            <div style={{ background: '#fff', borderRadius: 12, padding: '20px 22px', boxShadow: '0 1px 3px rgba(0,0,0,0.06)' }}>
              {sectionTitle(<FileTextOutlined/>, 'Thông tin booking')}

              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item name="channel" label="Kênh đặt phòng">
                    <Select options={CHANNEL_OPTIONS} placeholder="Chọn kênh đặt"/>
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item name="saleStaff" label="Sale phụ trách">
                    <Select
                      placeholder="Chọn nhân viên phụ trách"
                      allowClear
                      showSearch
                      optionFilterProp="label"
                      notFoundContent={loadingStaff ? 'Đang tải...' : 'Không tìm thấy nhân viên'}
                      options={staffList.map((s) => ({
                        label: `${s.fullName}${s.phone ? ` (${s.phone})` : ''}${s.departmentName ? ` - ${s.departmentName}` : ''}`,
                        value: s.fullName
                      }))}
                    />
                  </Form.Item>
                </Col>
              </Row>

              {requireInvoice && (
                <Row gutter={16}>
                  <Col span={16}>
                    <Form.Item name="invoiceInfo" label="Thông tin xuất hóa đơn (Tên Cty, MST, Địa chỉ, Email)">
                      <Input.TextArea rows={2} placeholder="Công ty TNHH ABC - MST: 0101234567 - Địa chỉ: ... - Email: ke-toan@abc.vn"/>
                    </Form.Item>
                  </Col>
                  <Col span={8}>
                    <Form.Item name="vatInvoiceCode" label="Mã hóa đơn VAT đã xuất">
                      <Input placeholder="HD-2026-001" maxLength={50}/>
                    </Form.Item>
                  </Col>
                </Row>
              )}
            </div>
          </Col>

          {/* ============ CỘT PHẢI ============ */}
          <Col span={8}>
            <div style={{ position: 'sticky', top: 0 }}>
              {/* Quick actions khi edit */}
              {isEdit && booking && (
                <div style={{ background: '#fff', borderRadius: 12, padding: '16px 18px', boxShadow: '0 1px 3px rgba(0,0,0,0.06)', marginBottom: 16 }}>
                  {sectionTitle(<WalletOutlined/>, 'Thao tác đơn')}
                  <Space direction="vertical" style={{ width: '100%' }} size={8}>
                    {canConfirm && (
                      <Button
                        block
                        icon={<CheckCircleOutlined/>}
                        style={{ backgroundColor: '#52c41a', borderColor: '#52c41a', color: '#fff' }}
                        loading={loading}
                        onClick={() => runQuickAction('CONFIRM')}
                      >
                        Xác nhận đơn đặt phòng
                      </Button>
                    )}
                    {canCheckIn && (
                      <Button
                        block
                        icon={<LoginOutlined/>}
                        style={{ backgroundColor: '#1677ff', borderColor: '#1677ff', color: '#fff' }}
                        loading={loading}
                        onClick={() => runQuickAction('CHECK_IN')}
                      >
                        Nhận phòng (Check-in)
                      </Button>
                    )}
                    {canCheckOut && (
                      <Button
                        block
                        icon={<LogoutOutlined/>}
                        style={{ backgroundColor: '#722ed1', borderColor: '#722ed1', color: '#fff' }}
                        loading={loading}
                        onClick={() => runQuickAction('CHECK_OUT')}
                      >
                        Trả phòng (Check-out)
                      </Button>
                    )}
                    {canCancel && (
                      <Button
                        block
                        danger
                        icon={<CloseCircleOutlined/>}
                        loading={loading}
                        onClick={() => runQuickAction('CANCEL')}
                      >
                        Hủy đơn đặt phòng
                      </Button>
                    )}
                    {/* {canDelete && (
                      <Popconfirm
                        title="Xóa đơn đặt phòng"
                        description={`Xóa đơn ${booking.bookingCode}? Hành động này không thể hoàn tác.`}
                        okText="Xóa"
                        okButtonProps={{ danger: true }}
                        cancelText="Hủy"
                        onConfirm={() => runQuickAction('DELETE')}
                      >
                        <Button block danger icon={<DeleteOutlined/>} loading={loading}>
                          Xóa đơn
                        </Button>
                      </Popconfirm>
                    )} */}
                  </Space>
                </div>
              )}

              {isEdit && booking && (
                <div style={{ background: '#fff', borderRadius: 12, padding: '16px 18px', boxShadow: '0 1px 3px rgba(0,0,0,0.06)', marginBottom: 16 }}>
                  {sectionTitle(<HomeOutlined/>, 'Phòng đang xếp & thời gian nhận/trả')}
                  {booking.bookingRooms?.length > 0
                    ? (
                      <Space direction="vertical" style={{ width: '100%' }} size={8}>
                        {booking.bookingRooms.map((br) => (
                          <div key={br.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#fafafa', borderRadius: 8, padding: '8px 10px' }}>
                            <Space>
                              <Tag color="geekblue">P{br.roomNumber || br.roomId}</Tag>
                              {br.roomTypeName ? <Text type="secondary" style={{ fontSize: 12 }}>{br.roomTypeName}</Text> : null}
                            </Space>
                            <Space direction="vertical" size={0} style={{ textAlign: 'right' }}>
                              <Text style={{ fontSize: 12 }}>
                                Nhận: {br.checkInAt ? dayjs(br.checkInAt).format('DD/MM/YYYY HH:mm') : '—'}
                              </Text>
                              <Text style={{ fontSize: 12 }}>
                                Trả: {br.checkOutAt ? dayjs(br.checkOutAt).format('DD/MM/YYYY HH:mm') : '—'}
                              </Text>
                            </Space>
                          </div>
                        ))}
                      </Space>
                      )
                    : (
                      <Text type="secondary">Chưa xếp phòng</Text>
                      )}
                </div>
              )}

              {/* Ghi chú */}
              <div style={{ background: '#fff', borderRadius: 12, padding: '20px 22px', boxShadow: '0 1px 3px rgba(0,0,0,0.06)', marginBottom: 16 }}>
                {sectionTitle(<FileTextOutlined/>, 'Ghi chú')}
                <Form.Item name="specialRequest" label="Yêu cầu riêng của khách">
                  <Input.TextArea rows={2} placeholder="Yêu cầu riêng" maxLength={500}/>
                </Form.Item>

                <Form.Item name="internalNote" label="Ghi chú xử lý nội bộ" style={{ marginBottom: 0 }}>
                  <Input.TextArea rows={2} placeholder="Ghi chú xử lý nội bộ" maxLength={500}/>
                </Form.Item>
              </div>

              {/* Thanh toán */}
              <div style={{ background: '#fff', borderRadius: 12, padding: '20px 22px', boxShadow: '0 1px 3px rgba(0,0,0,0.06)' }}>
                {sectionTitle(<WalletOutlined/>, 'Thanh toán')}

                {summaryRow('Tiền phòng', formatMoney(roomTotalPrice))}

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '7px 0' }}>
                  <span style={{ color: '#8c8c8c', fontSize: 13 }}>Phụ thu</span>
                  <InputNumber
                    min={0}
                    step={10000}
                    value={surcharge}
                    onChange={(val) => setSurcharge(val || 0)}
                    {...numberInputProps}
                    style={{ width: 150 }}
                    addonAfter="đ"
                    size="small"
                  />
                </div>

                <Divider style={{ margin: '4px 0 10px' }} dashed/>

                <div style={{ background: '#eef5ff', borderRadius: 8, padding: '10px 12px', marginBottom: 10 }}>
                  {summaryRow('Tổng tiền', formatMoney(totalPrice), { color: '#1677ff', fontSize: 17 })}
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '7px 0' }}>
                  <span style={{ color: '#8c8c8c', fontSize: 13 }}>Giảm trừ</span>
                  <Input.Group compact style={{ width: 190 }}>
                    <InputNumber
                      min={0}
                      step={10000}
                      value={discountAmount}
                      onChange={(val) => setDiscountAmount(val || 0)}
                      {...numberInputProps}
                      style={{ width: '62%' }}
                      size="small"
                    />
                    <Select defaultValue="VND" style={{ width: '38%' }} size="small" options={[{ label: 'VNĐ', value: 'VND' }]}/>
                  </Input.Group>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '7px 0' }}>
                  <span style={{ color: '#8c8c8c', fontSize: 13 }}>Đã thanh toán</span>
                  <Input.Group compact style={{ width: 190 }}>
                    <InputNumber
                      min={0}
                      step={50000}
                      value={deposit}
                      onChange={(val) => setDeposit(val || 0)}
                      {...numberInputProps}
                      style={{ width: '62%' }}
                      size="small"
                    />
                    <Select defaultValue="VND" style={{ width: '38%' }} size="small" options={[{ label: 'VNĐ', value: 'VND' }]}/>
                  </Input.Group>
                </div>

                <Divider style={{ margin: '4px 0 10px' }} dashed/>

                <div style={{ background: '#fff1f0', borderRadius: 8, padding: '10px 12px', marginBottom: 4 }}>
                  {summaryRow('Cần thanh toán', formatMoney(payableAmount), { color: '#cf1322', fontSize: 17 })}
                </div>
                {summaryRow('Còn lại sau cọc', formatMoney(remainingAmount), { color: '#d46b08' })}

                <Form.Item name="paymentMethod" label="Hình thức thanh toán" style={{ marginTop: 12, marginBottom: 14 }}>
                  <Select
                    options={BOOKING_PAYMENT_METHOD_OPTIONS}
                    placeholder="Hình thức thanh toán"
                    defaultValue={EBookingPaymentMethod.COUNTER}
                  />
                </Form.Item>

                <div style={{ background: '#fafafa', borderRadius: 8, padding: '10px 12px', marginBottom: 16, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
                  <Checkbox checked={isVatIncluded} onChange={(e) => setIsVatIncluded(e.target.checked)}>
                    Giá đã bao gồm VAT
                  </Checkbox>
                  <Checkbox checked={requireInvoice} onChange={(e) => setRequireInvoice(e.target.checked)}>
                    Khách có lấy hoá đơn VAT
                  </Checkbox>
                </div>

                <div style={{ fontSize: 13, color: '#8c8c8c', marginBottom: 16, textAlign: 'center' }}>
                  {isRoomAssigned
                    ? (
                      <span style={{ color: '#389e0d' }}>Đã xếp phòng — đơn sẽ ở trạng thái Xác nhận</span>
                      )
                    : (
                      <span>Chưa xếp phòng — đơn sẽ ở trạng thái Chờ xử lý</span>
                      )}
                </div>

                {isEdit
                  ? (
                    <Button
                      type="primary"
                      block
                      size="large"
                      icon={<SaveOutlined/>}
                      loading={loading}
                      onClick={handleUpdate}
                      style={{ borderRadius: 8, fontWeight: 600, height: 44, backgroundColor: '#1677ff' }}
                    >
                      Lưu thay đổi
                    </Button>
                    )
                  : (
                    <Button
                      type="primary"
                      block
                      size="large"
                      loading={loading}
                      onClick={handleCreate}
                      style={{ borderRadius: 8, fontWeight: 600, height: 44, backgroundColor: '#1677ff' }}
                    >
                      Tạo đơn
                    </Button>
                    )}
              </div>
            </div>
          </Col>
        </Row>
      </Form>
    </Modal>
  )
}

export default BookingFormModal
