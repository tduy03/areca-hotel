import { useState, useMemo, useEffect, useCallback } from 'react'
import { useLocation, useHistory } from 'react-router-dom'
import axios from 'axios'
import { QRCode } from 'antd'
import {
  FaCheck,
  FaUser,
  FaCreditCard,
  FaQrcode,
  FaHotel,
  FaLock,
  FaShieldAlt,
  FaConciergeBell,
  FaPrint,
  FaSpinner,
  FaCalendarAlt
} from 'react-icons/fa'
import { ROOMS_DATA, getRoomByIdOrSlug } from '../data/roomsData'
import { useCart } from '../context/CartContext'
import { notify } from 'src/utils/notify.util'
import { ENotify } from 'src/constants/enum'
import './CheckoutPage.scss'

const DEFAULT_ADDITIONAL_SERVICES = [
  { id: 'shuttle', code: 'SHUTTLE', name: 'Đưa đón sân bay khứ hồi', description: 'Xe Limousine đưa đón tận nơi 2 chiều an toàn, tiện nghi', price: 350000, status: 'ACTIVE', sortOrder: 1 },
  { id: 'bbq', code: 'BBQ', name: 'Tiệc tối BBQ bên hồ', description: 'Bữa tối lãng mạn hải sản và thịt nướng bên hồ bơi resort', price: 600000, status: 'ACTIVE', sortOrder: 2 },
  { id: 'spa', code: 'SPA', name: 'Gói Spa thảo mộc 60 phút', description: 'Thư giãn toàn thân với tinh dầu thiên nhiên', price: 450000, status: 'ACTIVE', sortOrder: 3 },
  { id: 'insurance', code: 'INSURANCE', name: 'Bảo hiểm du lịch nghỉ dưỡng', description: 'Bảo vệ quyền lợi chuyến đi lên tới 200.000.000đ', price: 120000, status: 'ACTIVE', sortOrder: 4 }
]

export default function CheckoutPage() {
  const location = useLocation()
  const history = useHistory()
  const { cart, setDates, setGuests, clearCart } = useCart()

  // Lấy dữ liệu đặt phòng từ router state hoặc sessionStorage
  const bookingState: any = useMemo(() => {
    const routerState: any = location.state
    if (routerState && (routerState.room || routerState.cartItems)) {
      sessionStorage.setItem('current_booking', JSON.stringify(routerState))
      return routerState
    }
    const saved = sessionStorage.getItem('current_booking')
    if (saved) {
      try {
        return JSON.parse(saved)
      } catch (_e) {
        // fallback
      }
    }
    return {}
  }, [location.state])

  // Kiểm tra xem đến từ giỏ hàng hay từ trang chi tiết phòng
  const cartItems: any[] = useMemo(() => {
    if (cart.items.length > 0) {
      return cart.items
    }
    if (bookingState.cartItems && bookingState.cartItems.length > 0) {
      return bookingState.cartItems
    }
    return []
  }, [cart.items, bookingState.cartItems])

  const isCartMode = cartItems.length > 0

  // Xác định phòng được chọn (chế độ đơn phòng)
  const room = useMemo(() => {
    if (isCartMode) return cartItems[0] // placeholder – sidebar dùng cartItems
    if (bookingState.room) return bookingState.room
    if (bookingState.roomId || bookingState.slug) {
      return getRoomByIdOrSlug(bookingState.roomId || bookingState.slug)
    }
    return ROOMS_DATA[0]
  }, [bookingState, isCartMode, cartItems])

  // Ngày nhận / trả phòng
  const todayStr = () => new Date().toISOString().split('T')[0]
  const tomorrowStr = () => {
    const d = new Date()
    d.setDate(d.getDate() + 1)
    return d.toISOString().split('T')[0]
  }

  // Khởi tạo ngày & khách ưu tiên từ CartContext nếu ở chế độ giỏ hàng
  const initialCheckIn = isCartMode
    ? (cart.checkIn || bookingState.checkIn || todayStr())
    : (bookingState.checkIn || cart.checkIn || todayStr())
  const initialCheckOut = isCartMode
    ? (cart.checkOut || bookingState.checkOut || tomorrowStr())
    : (bookingState.checkOut || cart.checkOut || tomorrowStr())
  const initialAdults = isCartMode
    ? (cart.adults ?? bookingState.adults ?? 2)
    : (bookingState.adults ?? cart.adults ?? 2)
  const initialChildren = isCartMode
    ? (cart.children ?? bookingState.children ?? 0)
    : (bookingState.children ?? cart.children ?? 0)

  const [checkIn, setCheckIn] = useState(initialCheckIn)
  const [checkOut, setCheckOut] = useState(initialCheckOut)
  const [adults, setAdults] = useState<number>(initialAdults)
  const [children, setChildren] = useState<number>(initialChildren)

  // Tổng số lượng phòng từ cart
  const totalCartRooms = useMemo(() => {
    return cartItems.reduce((sum: number, item: any) => sum + (Number(item.quantity) || 1), 0)
  }, [cartItems])

  const [roomCount, setRoomCount] = useState<number>(
    isCartMode ? (totalCartRooms || 1) : (bookingState.roomCount || 1)
  )

  // Tự động đồng bộ roomCount khi ở chế độ cart
  useEffect(() => {
    if (isCartMode && totalCartRooms > 0) {
      setRoomCount(totalCartRooms)
    }
  }, [isCartMode, totalCartRooms])

  // Lắng nghe cập nhật từ CartContext
  useEffect(() => {
    if (isCartMode) {
      if (cart.checkIn && cart.checkIn !== checkIn) setCheckIn(cart.checkIn)
      if (cart.checkOut && cart.checkOut !== checkOut) setCheckOut(cart.checkOut)
      if (cart.adults !== undefined && cart.adults !== adults) setAdults(cart.adults)
      if (cart.children !== undefined && cart.children !== children) setChildren(cart.children)
    }
  }, [cart.checkIn, cart.checkOut, cart.adults, cart.children, isCartMode])

  // Xử lý thay đổi ngày nhận phòng (đồng bộ cả local state và CartContext)
  const handleCheckInChange = (val: string) => {
    if (formErrors.checkIn) setFormErrors((prev: any) => ({ ...prev, checkIn: undefined }))
    let newOut = checkOut
    if (val >= checkOut) {
      const d = new Date(val)
      d.setDate(d.getDate() + 1)
      newOut = d.toISOString().split('T')[0]
      setCheckOut(newOut)
    }
    setCheckIn(val)
    setDates(val, newOut)
  }

  // Xử lý thay đổi ngày trả phòng (đồng bộ cả local state và CartContext)
  const handleCheckOutChange = (val: string) => {
    if (formErrors.checkOut) setFormErrors((prev: any) => ({ ...prev, checkOut: undefined }))
    setCheckOut(val)
    if (val > checkIn) {
      setDates(checkIn, val)
    }
  }

  // Xử lý thay đổi số người lớn (đồng bộ cả local state và CartContext)
  const handleAdultsChange = (val: number) => {
    if (formErrors.adults) setFormErrors((prev: any) => ({ ...prev, adults: undefined }))
    const num = Math.max(1, Number(val))
    setAdults(num)
    setGuests(num, children)
  }

  // Xử lý thay đổi số trẻ em (đồng bộ cả local state và CartContext)
  const handleChildrenChange = (val: number) => {
    const num = Math.max(0, Number(val))
    setChildren(num)
    setGuests(adults, num)
  }

  // Tính số đêm
  const nights = useMemo(() => {
    try {
      const d1 = new Date(checkIn)
      const d2 = new Date(checkOut)
      const diff = Math.round((d2.getTime() - d1.getTime()) / (1000 * 60 * 60 * 24))
      return diff > 0 ? diff : 1
    } catch (_e) {
      return 1
    }
  }, [checkIn, checkOut])

  // Thông tin khách hàng
  const [guestName, setGuestName] = useState(bookingState.CustomerName || bookingState.customerName || '')
  const [guestPhone, setGuestPhone] = useState(bookingState.CustomerPhone || bookingState.customerPhone || '')
  const [guestEmail, setGuestEmail] = useState(bookingState.CustomerEmail || bookingState.customerEmail || '')
  const [guestIdCard, setGuestIdCard] = useState(bookingState.CustomerIdCard || bookingState.customerIdCard || '')
  const [guestCity, setGuestCity] = useState(bookingState.CustomerAddress || bookingState.customerAddress || 'Hà Nội')
  const [guestNotes, setGuestNotes] = useState(bookingState.SpecialRequest || bookingState.specialRequest || '')

  // Dịch vụ bổ sung
  const [addons, setAddons] = useState({
    shuttle: Boolean(bookingState.airportShuttle),
    bbq: false,
    spa: false,
    insurance: Boolean(bookingState.insurance)
  })
  const [additionalServices, setAdditionalServices] = useState(DEFAULT_ADDITIONAL_SERVICES)
  useEffect(() => {
    axios.get('/api/public/additional-services').then((response) => {
      const items = response.data?.data
      if (!Array.isArray(items) || !items.length) return
      const activeItems = items.filter((item) => item.status === 'ACTIVE').sort((a, b) => Number(a.sortOrder || 0) - Number(b.sortOrder || 0))
      setAdditionalServices(activeItems)
      setAddons((current) => Object.fromEntries(activeItems.map((item) => [item.id, Boolean(current[item.id] || (item.code === 'SHUTTLE' && bookingState.airportShuttle) || (item.code === 'INSURANCE' && bookingState.insurance))])))
    }).catch(() => {})
  }, [bookingState.airportShuttle, bookingState.insurance])

  // Phương thức thanh toán
  const [paymentMethod, setPaymentMethod] = useState('vietqr')

  // Mã giảm giá
  const [couponCode, setCouponCode] = useState('')
  const [discountPercent, setDiscountPercent] = useState(0)
  const [couponMsg, setCouponMsg] = useState({ text: '', type: '' })

  // Điều khoản
  const [agreeTerms, setAgreeTerms] = useState(true)

  // RoomTypeId từ backend (slug mapping)
  const [roomTypeId, setRoomTypeId] = useState(null)

  // Fetch RoomTypeId from backend API
  const fetchRoomTypeId = useCallback(async () => {
    if (!room?.slug) return
    try {
      const response = await axios.get('/api/public/roomtypes', {
        params: { keyword: room.slug }
      })
      if (response.data.data?.items?.length > 0) {
        const matchedRoom = response.data.data.items.find(r => r.slug === room.slug || r.code.toLowerCase() === room.slug.toLowerCase())
        if (matchedRoom) {
          setRoomTypeId(matchedRoom.id)
        }
      }
    } catch (err) {
      console.warn('Could not fetch RoomTypeId:', err)
    }
  }, [room?.slug])

  useEffect(() => {
    fetchRoomTypeId()
  }, [fetchRoomTypeId])

  // Trạng thái hoàn tất đặt phòng
  const [isSuccess, setIsSuccess] = useState(false)
  const [bookingCode, setBookingCode] = useState('')
  const [copied, setCopied] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [formErrors, setFormErrors] = useState<any>({})

  // Thanh toán PayOS ngay tại bước 2
  const [createdBooking, setCreatedBooking] = useState(null)
  const [createdBookings, setCreatedBookings] = useState<any[]>([])
  const [payStep, setPayStep] = useState('form') // 'form' | 'paying'
  const [payData, setPayData] = useState(null)
  const [statusChecking, setStatusChecking] = useState(false)

  // Cuộn đầu trang khi vào
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  // Bảng giá dịch vụ bổ sung
  const ADDON_PRICES = Object.fromEntries(additionalServices.map((item) => [item.id, Number(item.price || 0)]))

  // Tính toán tổng tiền
  const cartRoomTotal = isCartMode
    ? cartItems.reduce((sum, item) => sum + item.priceNumber * item.quantity * nights, 0)
    : 0
  const roomTotal = isCartMode
    ? cartRoomTotal
    : (room.priceNumber || 570000) * nights * roomCount
  const addonsTotal = Object.entries(addons).reduce((sum, [key, val]) => {
    return val ? sum + (ADDON_PRICES[key] || 0) : sum
  }, 0)
  const taxAndFees = Math.round(roomTotal * 0.13) // 5% service fee + 8% VAT
  const discountAmount = Math.round((roomTotal + addonsTotal) * (discountPercent / 100))
  const grandTotal = Math.max(0, roomTotal + addonsTotal + taxAndFees - discountAmount)

  // Format tiền tệ VNĐ
  const formatVND = (num) => `${num.toLocaleString('vi-VN')}₫`

  // Format ngày giờ hạn thanh toán
  const formatDateTime = (iso) => {
    if (!iso) return ''
    const d = new Date(iso)
    return d.toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit', year: 'numeric' })
  }

  // Áp dụng mã giảm giá
  const handleApplyCoupon = (e) => {
    e.preventDefault()
    const code = couponCode.trim().toUpperCase()
    if (!code) return
    if (code === 'ARECAVIP' || code === 'RESORT10') {
      setDiscountPercent(10)
      setCouponMsg({ text: 'Áp dụng mã thành công! Giảm 10% tổng đơn.', type: 'success' })
    } else if (code === 'ARECA5') {
      setDiscountPercent(5)
      setCouponMsg({ text: 'Áp dụng mã thành công! Giảm 5% tổng đơn.', type: 'success' })
    } else {
      setDiscountPercent(0)
      setCouponMsg({ text: 'Mã khuyến mãi không hợp lệ hoặc đã hết hạn.', type: 'error' })
    }
  }

  // Validate thông tin bắt buộc tại bước 2
  const validateForm = () => {
    const errors: any = {}

    const name = guestName.trim()
    if (!name) errors.guestName = 'Vui lòng nhập họ và tên'
    else if (name.length < 2) errors.guestName = 'Họ và tên phải có ít nhất 2 ký tự'

    const phone = guestPhone.trim().replace(/[\s.-]/g, '')
    if (!phone) errors.guestPhone = 'Vui lòng nhập số điện thoại'
    else if (!/^(\+?84|0)\d{9,10}$/.test(phone)) errors.guestPhone = 'Số điện thoại không hợp lệ (VD: 0912 345 678)'

    const email = guestEmail.trim()
    if (!email) errors.guestEmail = 'Vui lòng nhập email'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.guestEmail = 'Email không hợp lệ'

    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const dIn = new Date(checkIn)
    const dOut = new Date(checkOut)

    if (!checkIn) errors.checkIn = 'Vui lòng chọn ngày nhận phòng'
    else if (isNaN(dIn.getTime()) || dIn < today) errors.checkIn = 'Ngày nhận phòng phải từ hôm nay trở đi'

    if (!checkOut) errors.checkOut = 'Vui lòng chọn ngày trả phòng'
    else if (isNaN(dOut.getTime())) errors.checkOut = 'Ngày trả phòng không hợp lệ'
    else if (checkIn && checkOut && dOut <= dIn) errors.checkOut = 'Ngày trả phòng phải sau ngày nhận phòng'
    else if (checkIn && checkOut && (dOut as any) - (dIn as any) > 60 * 86400000) errors.checkOut = 'Thời gian lưu trú không quá 60 ngày'

    if (!roomCount || Number(roomCount) < 1) errors.roomCount = 'Số phòng ít nhất là 1'
    if (!adults || Number(adults) < 1) errors.adults = 'Số người lớn ít nhất là 1'
    if (!agreeTerms) errors.agreeTerms = 'Vui lòng đồng ý với Điều khoản và Chính sách của resort'

    setFormErrors(errors)
    if (Object.keys(errors).length > 0) {
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return false
    }
    return true
  }

  // Xử lý gửi đơn đặt phòng
  const handleSubmitBooking = async (e) => {
    e.preventDefault()
    if (!validateForm()) return
    if (paymentMethod !== 'vietqr' && paymentMethod !== 'hotel') {
      notify({
        type: ENotify.WARNING,
        message: 'Vui lòng chọn phương thức thanh toán.'
      })
      return
    }

    setIsSubmitting(true)
    setSubmitError('')

    try {
      // Gói các thông tin checkout chưa có cột riêng vào Ghi chú nội bộ để quản trị thấy được
      const selectedAddons = additionalServices
        .filter((item) => addons[item.id])
        .map((item) => `${item.name} (+${formatVND(Number(item.price || 0))})`)
      const syncParts = []
      if (guestIdCard.trim()) syncParts.push(`CCCD/Hộ chiếu: ${guestIdCard.trim()}`)
      if (couponCode.trim() && discountPercent > 0) {
        syncParts.push(`Mã ưu đãi: ${couponCode.trim().toUpperCase()} (giảm ${discountPercent}%, -${formatVND(discountAmount)})`)
      }
      if (selectedAddons.length > 0) syncParts.push(`Dịch vụ thêm: ${selectedAddons.join('; ')}`)
      const buildPayload = (overrides: any) => ({
        CustomerName: guestName.trim(),
        CustomerEmail: guestEmail.trim(),
        CustomerPhone: guestPhone.trim(),
        CustomerAddress: guestCity.trim(),
        Note: guestNotes.trim(),
        InternalNote: syncParts.join(' | ') || undefined,
        CheckInDate: checkIn,
        CheckOutDate: checkOut,
        BabyCount: 0,
        IsRoomAssigned: false,
        Deposit: 0,
        PaymentMethod: paymentMethod === 'vietqr' ? 'ONLINE' : 'COUNTER',
        RequireInvoice: false,
        IsVatIncluded: true,
        SpecialRequest: guestNotes.trim(),
        RoomIds: [],
        ...overrides
      })
      const extractBooking = (response: any) => {
        const responseData = response.data.data
        if (response.data.status !== 201 || !responseData) {
          console.error('Invalid response structure:', response.data)
          const msg = response.data.message || 'Khong the tao booking'
          throw new Error(msg)
        }
        const bk = {
          id: responseData.Id ?? responseData.id,
          code: responseData.BookingCode ?? responseData.bookingCode ?? responseData.code
        }
        if (!bk.id) {
          const msg = response.data.message || 'Khong the tao booking'
          throw new Error(msg)
        }
        return bk
      }

      let created: any = null
      let codes: string[] = []

      if (isCartMode && cartItems.length > 1) {
        // --- Giỏ hàng nhiều hạng phòng: tách thành NHIỀU booking, mỗi hạng phòng 1 booking,
        //     dùng chung PaymentGroupId để thanh toán gộp 1 QR.
        let existingList = createdBookings
        if (!existingList || existingList.length === 0) {
          const storedGroup = sessionStorage.getItem('pending_payment_group') as string
          const groupId = storedGroup || (typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `grp-${Date.now()}-${Math.random().toString(36).slice(2)}`)
          sessionStorage.setItem('pending_payment_group', groupId)

          const roomTotals = cartItems.map((item) =>
            Number(item.priceNumber || 0) * nights * (Number(item.quantity) || 1))
          const totalRoom = roomTotals.reduce((a: number, b: number) => a + b, 0)
          let accS = 0
          let accD = 0

          existingList = []
          for (let idx = 0; idx < cartItems.length; idx++) {
            const item = cartItems[idx]
            const share = totalRoom > 0 ? roomTotals[idx] / totalRoom : 1 / cartItems.length
            let s = Math.round(addonsTotal * share)
            let d = Math.round(discountAmount * share)
            if (idx === cartItems.length - 1) {
              s = addonsTotal - accS
              d = discountAmount - accD
            }
            accS += s
            accD += d

            const payload = buildPayload({
              AdultCount: Number(item.adults ?? item.maxAdults) || Number(adults) || 1,
              ChildCount: Number(item.children) || Number(children) || 0,
              RoomCount: Number(item.quantity) || 1,
              RoomTypeId: Number(item.roomTypeId),
              UnitPrice: Number(item.priceNumber) || 570000,
              Surcharge: s,
              DiscountAmount: d,
              PaymentGroupId: groupId
            })

            const res = await axios.post('/api/public/bookings', payload)
            existingList.push(extractBooking(res))
          }
          setCreatedBookings(existingList)
        }
        created = existingList[0]
        codes = existingList.map((bk) => bk.code)
      } else {
        // --- Chế độ đơn phòng / giỏ hàng chỉ 1 hạng phòng
        if (!roomTypeId) {
          throw new Error('Không tìm thấy thông tin loại phòng từ hệ thống. Vui lòng tải lại trang.')
        }

        const bookingPayload = buildPayload({
          AdultCount: Number(adults),
          ChildCount: Number(children),
          RoomCount: Number(isCartMode ? totalCartRooms : roomCount),
          RoomTypeId: roomTypeId,
          UnitPrice: room.priceNumber || 570000,
          Surcharge: addonsTotal,
          DiscountAmount: discountAmount
        })

        if (!createdBooking) {
          const bookingResponse = await axios.post('/api/public/bookings', bookingPayload)
          created = extractBooking(bookingResponse)
          setCreatedBooking(created)
        } else {
          created = createdBooking
        }
        codes = [created.code]
        setCreatedBookings([created])
      }

      sessionStorage.removeItem('current_booking')

      if (paymentMethod === 'vietqr') {
        // 2. Tạo link thanh toán PayOS -> hiện QR ngay tại bước 2
        let paymentResponse
        if (isCartMode && cartItems.length > 1) {
          const bookingIds = (createdBookings.length > 0 ? createdBookings : [created]).map((bk) => bk.id)
          paymentResponse = await axios.post('/api/public/bookings/payment/payos/combined', {
            BookingIds: bookingIds
          })
        } else {
          paymentResponse = await axios.post(`/api/public/bookings/${created.id}/payment/payos`)
        }
        const pData = paymentResponse.data.data

        if (!pData || !pData.orderCode) {
          throw new Error('Không nhận được link thanh toán từ PayOS')
        }

        setPayData(pData)
        setPayStep('paying')
        window.scrollTo({ top: 0, behavior: 'smooth' })
      } else {
        // Thanh toán tại quầy: xác nhận luôn
        setBookingCode(codes.join(', '))
        setIsSuccess(true)
        if (isCartMode) clearCart()
        window.scrollTo({ top: 0, behavior: 'smooth' })
      }
    } catch (error) {
      console.error('Booking error:', error)
      const message = error.response?.data?.message || error.message || 'Có lỗi xảy ra khi đặt phòng. Vui lòng thử lại.'
      setSubmitError(message)
      notify({
        type: ENotify.ERROR,
        message
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  // Tự động kiểm tra trạng thái thanh toán mỗi 5 giây
  useEffect(() => {
    if (payStep !== 'paying' || !payData?.orderCode) return

    const checkStatus = async () => {
      try {
        const res = await axios.get(`/api/public/bookings/payos-status/${payData.orderCode}`)
        const d = res.data?.data
        if (d && d.isPaid === true) {
          clearInterval(interval)
          const bkCodes = (createdBookings.length > 0 ? createdBookings : (createdBooking ? [createdBooking] : []))
            .map((bk) => bk.code)
            .join(', ')
          setBookingCode(bkCodes)
          setTimeout(() => {
            setIsSuccess(true)
            if (isCartMode) clearCart()
            setPayStep('form')
            window.scrollTo({ top: 0, behavior: 'smooth' })
          }, 500)
        }
      } catch (err) {
        // bỏ qua, chờ lần kiểm tra tiếp theo
      }
    }

    const interval = setInterval(checkStatus, 5000)
    return () => clearInterval(interval)
  }, [payStep, payData, createdBooking, createdBookings])

  // Kiểm tra trạng thái thủ công
  const handleCheckPaymentStatus = async () => {
    if (!payData?.orderCode || statusChecking) return
    setStatusChecking(true)
    try {
      const res = await axios.get(`/api/public/bookings/payos-status/${payData.orderCode}`)
      const d = res.data?.data
      if (d && d.isPaid === true) {
        const bkCodes = (createdBookings.length > 0 ? createdBookings : (createdBooking ? [createdBooking] : []))
          .map((bk) => bk.code)
          .join(', ')
        setBookingCode(bkCodes)
        setIsSuccess(true)
        if (isCartMode) clearCart()
        setPayStep('form')
        window.scrollTo({ top: 0, behavior: 'smooth' })
      } else {
        notify({
          type: ENotify.WARNING,
          message: 'Quý khách chưa thanh toán thành công. Vui lòng quét lại mã QR.'
        })
      }
    } catch (err) {
      notify({
        type: ENotify.ERROR,
        message: 'Không kiểm tra được trạng thái thanh toán. Vui lòng thử lại.'
      })
    } finally {
      setStatusChecking(false)
    }
  }

  const handleCopy = (text) => {
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="checkout-page">
      {/* 1. HERO BANNER */}
      <section className="checkout-hero">
        <div className="checkout-hero__content">
          <h1 className="checkout-hero__title">Xác Nhận & Thanh Toán Đặt Phòng</h1>
          <p className="checkout-hero__subtitle">
            Hoàn tất thông tin thanh toán an toàn để trải nghiệm kỳ nghỉ 5 sao tại Areca Resort & Spa
          </p>

          {/* Progress Steps */}
          <div className="checkout-hero__steps">
            <div className="step-item completed">
              <span className="step-num">✓</span>
              <span>Chọn phòng nghỉ</span>
            </div>
            <span className="step-arrow">&gt;</span>
            <div className={`step-item ${!isSuccess ? 'active' : 'completed'}`}>
              <span className="step-num">2</span>
              <span>Thông tin & Thanh toán</span>
            </div>
            <span className="step-arrow">&gt;</span>
            <div className={`step-item ${isSuccess ? 'active' : ''}`}>
              <span className="step-num">3</span>
              <span>Xác nhận thành công</span>
            </div>
          </div>
        </div>
      </section>

      {/* 2. SUCCESS VIEW (KHI HOÀN TẤT) */}
      {isSuccess
        ? (
          <div className="checkout-success-view">
            <div className="success-card">
              <div className="success-icon-wrap">
                <FaCheck/>
              </div>
              <h2>Đặt Phòng Thành Công!</h2>
              <p className="sub">
                Cảm ơn quý khách <b>{guestName}</b> đã đặt phòng tại <b>Areca Resort & Spa Ninh Bình</b>. Thông tin xác nhận chi tiết đã được gửi tới hòm thư <b>{guestEmail}</b>.
              </p>

              {/* <div className="booking-code-badge">
                Mã xác nhận đặt phòng: <strong>{bookingCode}</strong>
              </div> */}

              <div className="success-receipt-box">
                <div className="receipt-row">
                  <span className="label">Hạng phòng:</span>
                  <span className="val">
                    {isCartMode
                      ? cartItems.map((item) => `${item.name}${Number(item.quantity) > 1 ? ` ×${item.quantity}` : ''}`).join('; ')
                      : room.name}
                  </span>
                </div>
                <div className="receipt-row">
                  <span className="label">Thời gian lưu trú:</span>
                  <span className="val">{checkIn} &rarr; {checkOut} ({nights} đêm)</span>
                </div>
                <div className="receipt-row">
                  <span className="label">Số phòng:</span>
                  <span className="val">{isCartMode ? totalCartRooms : roomCount} phòng</span>
                </div>
                <div className="receipt-row">
                  <span className="label">Thời gian nhận/trả từng phòng:</span>
                  <span className="val">
                    {isCartMode
                      ? cartItems.map((item) =>
                        Array.from({ length: Number(item.quantity) || 1 }, (_, idx) => `${item.name} #${idx + 1}`)
                      ).flat().join(', ')
                      : Array.from({ length: roomCount }, (_, idx) => `${room.name} #${idx + 1}`).join(', ')}
                    <br/>
                    <span style={{ fontSize: 12 }}>
                      Nhận: {checkIn} 14:00 &nbsp;|&nbsp; Trả: {checkOut} 12:00 (mỗi phòng nhận/trả độc lập)
                    </span>
                  </span>
                </div>
                <div className="receipt-row">
                  <span className="label">Số lượng khách:</span>
                  <span className="val">{adults} Người lớn, {children} Trẻ em</span>
                </div>
                <div className="receipt-row">
                  <span className="label">Phương thức thanh toán:</span>
                  <span className="val">
                    {paymentMethod === 'vietqr' && 'Chuyển khoản Ngân hàng VietQR'}
                    {paymentMethod === 'hotel' && 'Thanh toán trực tiếp tại Lễ tân'}
                  </span>
                </div>
                <div className="receipt-row">
                  <span className="label">Tổng tiền thanh toán:</span>
                  <span className="val" style={{ color: '#e8a700', fontSize: 16 }}>{formatVND(grandTotal)}</span>
                </div>
              </div>

              {/* <div className="success-actions">
                <button
                  type="button"
                  className="btn-secondary-print"
                  onClick={() => window.print()}
                >
                  <FaPrint/> In hóa đơn xác nhận
                </button>
                <a href="/" className="btn-primary-home">
                  Về trang chủ Resort
                </a>
              </div>
              */}
            </div>
          </div>
          )
        : (
      /* 3. MAIN CHECKOUT FORM LAYOUT */
          <div className="checkout-container">
            <form className="checkout-layout" onSubmit={handleSubmitBooking}>
              {/* CỘT TRÁI: FORM & THANH TOÁN */}
              <div className="checkout-main-content">
                {/* Card 1: Thông tin khách hàng */}
                <div className="checkout-card">
                  <div className="checkout-card__header">
                    <div className="header-icon"><FaUser/></div>
                    <h3>Thông Tin Khách Hàng Lưu Trú</h3>
                  </div>

                  <div className="checkout-form-grid">
                    <div className="form-group-field">
                      <label>Họ và tên người đặt <span className="req">*</span></label>
                      <input
                        type="text"
                        placeholder="Ví dụ: Nguyễn Văn A"
                        value={guestName}
                        onChange={(e) => {
                          setGuestName(e.target.value)
                          if (formErrors.guestName) setFormErrors({ ...formErrors, guestName: undefined })
                        }}
                      />
                      {formErrors.guestName && <div className="field-error">{formErrors.guestName}</div>}
                    </div>

                    <div className="form-group-field">
                      <label>Số điện thoại liên hệ <span className="req">*</span></label>
                      <input
                        type="tel"
                        placeholder="Ví dụ: 0912 345 678"
                        value={guestPhone}
                        onChange={(e) => {
                          setGuestPhone(e.target.value)
                          if (formErrors.guestPhone) setFormErrors({ ...formErrors, guestPhone: undefined })
                        }}
                      />
                      {formErrors.guestPhone && <div className="field-error">{formErrors.guestPhone}</div>}
                    </div>

                    <div className="form-group-field">
                      <label>Địa chỉ Email nhận vé <span className="req">*</span></label>
                      <input
                        type="email"
                        placeholder="email@domain.com"
                        value={guestEmail}
                        onChange={(e) => {
                          setGuestEmail(e.target.value)
                          if (formErrors.guestEmail) setFormErrors({ ...formErrors, guestEmail: undefined })
                        }}
                      />
                      {formErrors.guestEmail && <div className="field-error">{formErrors.guestEmail}</div>}
                    </div>

                    <div className="form-group-field">
                      <label>Số CCCD / Hộ chiếu</label>
                      <input
                        type="text"
                        placeholder="Số căn cước hoặc passport"
                        value={guestIdCard}
                        onChange={(e) => setGuestIdCard(e.target.value)}
                      />
                    </div>

                    <div className="form-group-field full-width">
                      <label>Quốc gia / Tỉnh thành cư trú</label>
                      <input
                        type="text"
                        value={guestCity}
                        onChange={(e) => setGuestCity(e.target.value)}
                      />
                    </div>

                    <div className="form-group-field full-width">
                      <label>Ghi chú & Yêu cầu đặc biệt (nếu có)</label>
                      <textarea
                        placeholder="Ví dụ: Nhận phòng muộn sau 18:00, ưu tiên phòng tầng cao, giường phụ cho bé..."
                        value={guestNotes}
                        onChange={(e) => setGuestNotes(e.target.value)}
                      />
                    </div>
                  </div>
                </div>

                {/* Card 2: Thông tin lưu trú */}
                {/* <div className="checkout-card">
                  <div className="checkout-card__header">
                    <div className="header-icon"><FaCalendarAlt/></div>
                    <h3>Thông Tin Lưu Trú</h3>
                    {isCartMode && (
                      <span className="sync-badge">
                        <FaCheck/> Đã đồng bộ với Giỏ hàng
                      </span>
                    )}
                  </div>

                  <div className="checkout-form-grid">
                    <div className="form-group-field">
                      <label>Ngày nhận phòng <span className="req">*</span></label>
                      <input
                        type="date"
                        value={checkIn}
                        min={todayStr()}
                        onChange={(e) => handleCheckInChange(e.target.value)}
                      />
                      {formErrors.checkIn && <div className="field-error">{formErrors.checkIn}</div>}
                    </div>

                    <div className="form-group-field">
                      <label>Ngày trả phòng <span className="req">*</span></label>
                      <input
                        type="date"
                        value={checkOut}
                        min={checkIn}
                        onChange={(e) => handleCheckOutChange(e.target.value)}
                      />
                      {formErrors.checkOut && <div className="field-error">{formErrors.checkOut}</div>}
                    </div>

                    <div className="form-group-field">
                      <label>Số người lớn <span className="req">*</span></label>
                      <select
                        value={adults}
                        onChange={(e) => handleAdultsChange(Number(e.target.value))}
                      >
                        {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                          <option key={n} value={n}>{n} người lớn</option>
                        ))}
                      </select>
                      {formErrors.adults && <div className="field-error">{formErrors.adults}</div>}
                    </div>

                    <div className="form-group-field">
                      <label>Số trẻ em</label>
                      <select
                        value={children}
                        onChange={(e) => handleChildrenChange(Number(e.target.value))}
                      >
                        {[0, 1, 2, 3, 4, 5].map((n) => (
                          <option key={n} value={n}>{n} trẻ em</option>
                        ))}
                      </select>
                    </div>

                    <div className="form-group-field full-width">
                      <label>Số lượng phòng {isCartMode && <span className="cart-sync-hint">(tự động theo giỏ hàng)</span>}</label>
                      {isCartMode
                        ? (
                          <div className="cart-room-count-box">
                            <span className="room-count-text">
                              <strong>{totalCartRooms} phòng</strong> ({cartItems.length} hạng phòng đã chọn)
                            </span>
                            <span className="room-count-breakdown">
                              {cartItems.map((item: any) => `${item.name} (x${item.quantity})`).join(', ')}
                            </span>
                          </div>
                          )
                        : (
                          <input
                            type="number"
                            min="1"
                            value={roomCount}
                            onChange={(e) => {
                              setRoomCount(Number(e.target.value))
                              if (formErrors.roomCount) setFormErrors({ ...formErrors, roomCount: undefined })
                            }}
                          />
                          )}
                      {formErrors.roomCount && <div className="field-error">{formErrors.roomCount}</div>}
                    </div>

                    <div className="form-group-field full-width">
                      <div className="checkout-nights-banner">
                        🌙 <strong>{nights} đêm</strong> lưu trú (từ <strong>{checkIn}</strong> đến <strong>{checkOut}</strong>)
                      </div>
                    </div>
                  </div>
                </div> */}

                {/* Card 3: Dịch vụ tiện ích nâng cao */}
                <div className="checkout-card">
                  <div className="checkout-card__header">
                    <div className="header-icon"><FaConciergeBell/></div>
                    <h3>Dịch Vụ Tiện Ích Bổ Sung</h3>
                  </div>

                  <div className="addons-grid">
                    {additionalServices.map((service) => (
                      <label key={service.id} className={`addon-item ${addons[service.id] ? 'selected' : ''}`}>
                        <input type="checkbox" checked={Boolean(addons[service.id])} onChange={(event) => setAddons({ ...addons, [service.id]: event.target.checked })}/>
                        <div className="addon-info"><div className="addon-name">{service.name}</div><div className="addon-desc">{service.description}</div><div className="addon-price">+{formatVND(Number(service.price || 0))}</div></div>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Card 4: Phương thức thanh toán */}
                <div className="checkout-card">
                  <div className="checkout-card__header">
                    <div className="header-icon"><FaCreditCard/></div>
                    <h3>Phương Thức Thanh Toán</h3>
                  </div>

                  {/* Payment Options Tabs */}
                  <div className="payment-methods-tabs">
                    <div
                      className={`payment-tab-btn ${paymentMethod === 'vietqr' ? 'active' : ''}`}
                      onClick={() => setPaymentMethod('vietqr')}
                    >
                      <FaQrcode className="tab-icon"/>
                      <span className="tab-title">Chuyển khoản QR/VietQR</span>
                    </div>

                    <div
                      className={`payment-tab-btn ${paymentMethod === 'hotel' ? 'active' : ''}`}
                      onClick={() => setPaymentMethod('hotel')}
                    >
                      <FaHotel className="tab-icon"/>
                      <span className="tab-title">Tại quầy Lễ tân</span>
                    </div>
                  </div>

                  {/* Tab 1: QR/VietQR */}
                  {paymentMethod === 'vietqr' && (
                    <div className="payment-panel">
                      {payStep === 'paying' && payData
                        ? (
                          <div className="payos-pay-board">
                            <div className="pay-board__heading">
                              <FaQrcode/>
                              <span className="pay-board__title">Quét mã QR để thanh toán</span>
                              <span className="pay-board__status">
                                <FaSpinner className="fa-spin" style={{ marginRight: 6 }}/>
                                Đang chờ quý khách thanh toán...
                              </span>
                            </div>

                            <div className="pay-board__body">
                              <div className="pay-board__qr">
                                {payData.qrCode
                                  ? /^data:image\//.test(payData.qrCode)
                                    ? (<img src={payData.qrCode} alt="Ma QR VietQR"/>)
                                    : (<QRCode value={payData.qrCode} size={220} bordered={false} icon="https://areca-hotel.vn/logo.png" iconSize={28}/>)
                                  : (
                                    <div className="pay-board__qr-fallback">Khong co QR. Vui long dung link du phong ben duoi.</div>
                                    )}
                                <div className="pay-board__qr-hint">Dùng ứng dụng ngân hàng quét mã để chuyển khoản</div>
                              </div>

                              <div className="pay-board__info">
                                <div className="pay-board__row">
                                  <span className="label">Đơn giá / đêm</span>
                                  <span className="val">{formatVND(room.priceNumber || 570000)}</span>
                                </div>
                                <div className="pay-board__row">
                                  <span className="label">Số đêm</span>
                                  <span className="val">{nights} đêm</span>
                                </div>
                                <div className="pay-board__row">
                                  <span className="label">Số phòng</span>
                                  <span className="val">{roomCount} phòng</span>
                                </div>
                                <div className="pay-board__row">
                                  <span className="label">Khách lưu trú</span>
                                  <span className="val">{adults} Người lớn{children > 0 ? `, ${children} Trẻ em` : ''}</span>
                                </div>
                                <div className="pay-board__row">
                                  <span className="label">Số tiền chuyển khoản</span>
                                  <span className="val" style={{ color: '#e8a700', fontWeight: 800 }}>{formatVND(payData.amount || 0)}</span>
                                </div>
                                <div className="pay-board__row">
                                  <span className="label">Nội dung chuyển khoản</span>
                                  <span className="val">Thanh toán đơn đặt phòng</span>
                                </div>
                                <div className="pay-board__row">
                                  <span className="label">Hạn thanh toán</span>
                                  <span className="val">{formatDateTime(payData.expiredAt)}</span>
                                </div>
                                <div className="pay-board__row">
                                  <span className="label">Link thanh toán (dự phòng)</span>
                                  <span className="val">
                                    {payData.checkoutUrl
                                      ? (
                                        <a href={payData.checkoutUrl} target="_blank" rel="noopener noreferrer" style={{ color: '#173D2D', fontWeight: 700 }}>
                                          Mở link PayOS
                                        </a>
                                        )
                                      : '-'}
                                  </span>
                                </div>
                              </div>
                            </div>

                            <div className="pay-board__actions">
                              <button type="button" className="btn-check-status" onClick={handleCheckPaymentStatus} disabled={statusChecking}>
                                {statusChecking
                                  ? (
                                    <>
                                      <FaSpinner className="fa-spin" style={{ marginRight: 6 }}/>
                                      Đang kiểm tra...
                                    </>
                                    )
                                  : (
                                      'Kiểm tra trạng thái thanh toán'
                                    )}
                              </button>
                              <button type="button" className="btn-back-form" onClick={() => setPayStep('form')}>
                                Quay lại thông tin
                              </button>
                            </div>
                          </div>
                          )
                        : (
                          <div className="vietqr-box">
                            <p className="hotel-pay-notice">
                              Chọn phương thức này để khách hàng <strong>quét mã QR VietQR</strong> chuyển khoản thanh toán ngay. Sau khi quý khách nhấn <strong>Xác nhận đặt phòng &amp; thanh toán</strong>, hệ thống sẽ tạo mã QR hiển thị ngay tại đây, đồng thời cung cấp link thanh toán dự phòng.
                            </p>
                          </div>
                          )}
                    </div>
                  )}

                  {/* Tab 2: Tại quầy Lễ tân */}
                  {paymentMethod === 'hotel' && (
                    <div className="payment-panel">
                      <p className="hotel-pay-notice">
                        Quý khách có thể lựa chọn <strong>thanh toán bằng tiền mặt hoặc quẹt thẻ</strong> trực tiếp tại quầy Lễ tân khi làm thủ tục nhận phòng (Check-in). Chúng tôi sẽ giữ phòng đảm bảo cho quý khách đến 18:00 ngày nhận phòng.
                      </p>
                    </div>
                  )}
                </div>

                {/* Điều khoản & Xác nhận */}
                <div className="checkout-submit-wrap">
                  {payStep === 'paying'
                    ? (
                      <div className="pay-board__waiting">
                        <FaSpinner className="fa-spin" style={{ marginRight: 8 }}/>
                        Đã tạo mã QR thanh toán. Hệ thống tự động chuyển sang bước 3 khi quý khách thanh toán thành công.
                      </div>
                      )
                    : (
                      <>
                        <label className="terms-check">
                          <input
                            type="checkbox"
                            checked={agreeTerms}
                            onChange={(e) => {
                              setAgreeTerms(e.target.checked)
                              if (formErrors.agreeTerms) setFormErrors({ ...formErrors, agreeTerms: undefined })
                            }}
                          />
                          <span>
                            Tôi đã đọc và đồng ý với các <a href="#policy">Quy chế đặt phòng</a> và <a href="#terms">Chính sách hủy phòng</a> của Areca Resort & Spa.
                          </span>
                        </label>
                        {formErrors.agreeTerms && <div className="field-error" style={{ alignSelf: 'flex-start' }}>{formErrors.agreeTerms}</div>}

                        {submitError && (
                          <div className="submit-error" style={{ color: '#e74c3c', marginBottom: 12, padding: 10, background: '#fdf2f2', borderRadius: 8, fontSize: 14 }}>
                            {submitError}
                          </div>
                        )}

                        <button type="submit" className="btn-confirm-checkout" disabled={isSubmitting}>
                          {isSubmitting
                            ? (
                              <>
                                <FaSpinner className="fa-spin" style={{ marginRight: 8 }}/>
                                ĐANG XỬ LÝ...
                              </>
                              )
                            : (
                              <>
                                <FaLock/> XÁC NHẬN ĐẶT PHÒNG & THANH TOÁN
                              </>
                              )}
                        </button>
                      </>
                      )}
                </div>
              </div>

              {/* CỘT PHẢI: STICKY ORDER SUMMARY */}
              <aside className="checkout-sidebar-summary">
                <div className="summary-card">
                  <div className="summary-card__header">
                    <h4>Chi Tiết Đặt Phòng</h4>
                  </div>

                  {/* Room Preview – hỗ trợ cả single và cart mode */}
                  {isCartMode
                    ? (
                      <div className="summary-card__cart-rooms">
                        {cartItems.map((item: any, idx: number) => (
                          <div key={item.roomTypeId || idx} className="checkout-cart-item">
                            <img
                              src={item.image || '/images/room_superior.jpg'}
                              alt={item.name}
                            />
                            <div className="checkout-cart-item__info">
                              <div className="name">{item.name}</div>
                              <div className="qty-nights">{item.quantity} phòng × {nights} đêm</div>
                              <div className="price">{formatVND(item.priceNumber * item.quantity * nights)}</div>
                            </div>
                          </div>
                        ))}
                      </div>
                      )
                    : (
                      <div className="summary-card__room-preview">
                        <img src={room.images?.[0] || '/images/room_superior.jpg'} alt={room.name}/>
                        <div className="room-meta">
                          <h5>{room.name}</h5>
                          <div className="spec">{room.area}m² • {room.bed}</div>
                        </div>
                      </div>
                      )}

                  {/* Stay Dates */}
                  <div className="summary-card__dates">
                    <div className="date-col">
                      <div className="d-label">Nhận phòng:</div>
                      <div className="d-val">{checkIn}</div>
                      <small style={{ color: '#8c9ba5' }}>Từ 14:00</small>
                    </div>
                    <div className="date-col">
                      <div className="d-label">Trả phòng:</div>
                      <div className="d-val">{checkOut}</div>
                      <small style={{ color: '#8c9ba5' }}>Trước 12:00</small>
                    </div>
                  </div>

                  {/* Price Breakdown */}
                  <div className="summary-card__calc">
                    <div className="calc-row">
                      <span>Thời gian lưu trú:</span>
                      <strong>{nights} đêm</strong>
                    </div>

                    {isCartMode
                      ? (
                        <div className="calc-row">
                          <span>Tổng phòng:</span>
                          <span>{cartItems.reduce((s: number, i: any) => s + i.quantity, 0)} phòng ({cartItems.length} loại)</span>
                        </div>
                        )
                      : (
                        <div className="calc-row">
                          <span>Số phòng:</span>
                          <span>{roomCount} phòng</span>
                        </div>
                        )}

                    <div className="calc-row">
                      <span>Khách lưu trú:</span>
                      <span>{adults} Người lớn{children > 0 ? `, ${children} Trẻ em` : ''}</span>
                    </div>

                    <div className="calc-row">
                      <span>Tiền phòng ({nights} đêm):</span>
                      <span>{formatVND(roomTotal)}</span>
                    </div>

                    {addonsTotal > 0 && (
                      <div className="calc-row">
                        <span>Dịch vụ bổ sung:</span>
                        <span>+{formatVND(addonsTotal)}</span>
                      </div>
                    )}

                    <div className="calc-row">
                      <span>Thuế & Phí dịch vụ (13%):</span>
                      <span>+{formatVND(taxAndFees)}</span>
                    </div>

                    {discountAmount > 0 && (
                      <div className="calc-row discount">
                        <span>Ưu đãi khuyến mãi ({discountPercent}%):</span>
                        <span>-{formatVND(discountAmount)}</span>
                      </div>
                    )}

                    <div className="calc-row total">
                      <span>TỔNG THANH TOÁN:</span>
                      <span className="total-amount">{formatVND(grandTotal)}</span>
                    </div>
                  </div>

                  {/* Coupon Code Input */}
                  <div className="summary-card__coupon">
                    <div className="coupon-form">
                      <input
                        type="text"
                        placeholder="Mã ưu đãi (VD: ARECAVIP)"
                        value={couponCode}
                        onChange={(e) => setCouponCode(e.target.value)}
                      />
                      <button type="button" onClick={handleApplyCoupon}>
                        Áp dụng
                      </button>
                    </div>
                    {couponMsg.text && (
                      <div className={`coupon-msg ${couponMsg.type}`}>
                        {couponMsg.text}
                      </div>
                    )}
                  </div>
                </div>

                {/* Trust Guarantees */}
                {/* <div className="trust-box">
                  <div className="trust-item">
                    <FaShieldAlt/> Bảo mật thanh toán mã hóa 256-bit SSL
                  </div>
                  <div className="trust-item">
                    <FaCheck/> Xác nhận giữ chỗ tức thì qua tin nhắn & email
                  </div>
                  <div className="trust-item">
                    <FaConciergeBell/> Hỗ trợ 24/7 qua hotline: +84 28 3822 0000
                  </div>
                </div> */}
              </aside>
            </form>
          </div>
          )}
    </div>
  )
}
