import { useState, useMemo, useEffect, useCallback } from 'react'
import { useLocation, useHistory, Link } from 'react-router-dom'
import axios from 'axios'
import { QRCode } from 'antd'
import {
  FaCheck,
  FaUser,
  FaPhoneAlt,
  FaEnvelope,
  FaIdCard,
  FaMapMarkerAlt,
  FaCreditCard,
  FaQrcode,
  FaWallet,
  FaHotel,
  FaLock,
  FaShieldAlt,
  FaConciergeBell,
  FaPrint,
  FaArrowLeft,
  FaCopy,
  FaGift,
  FaSpinner,
  FaCalendarAlt
} from 'react-icons/fa'
import { ROOMS_DATA, getRoomByIdOrSlug } from '../data/roomsData'
import './CheckoutPage.scss'

export default function CheckoutPage() {
  const location = useLocation()
  const history = useHistory()

  // Lấy dữ liệu đặt phòng từ router state hoặc sessionStorage
  const bookingState = useMemo(() => {
    if (location.state && location.state.room) {
      sessionStorage.setItem('current_booking', JSON.stringify(location.state))
      return location.state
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

  // Xác định phòng được chọn
  const room = useMemo(() => {
    if (bookingState.room) return bookingState.room
    if (bookingState.roomId || bookingState.slug) {
      return getRoomByIdOrSlug(bookingState.roomId || bookingState.slug)
    }
    return ROOMS_DATA[0]
  }, [bookingState])

  // Ngày nhận / trả phòng
  const todayStr = () => new Date().toISOString().split('T')[0]
  const tomorrowStr = () => {
    const d = new Date()
    d.setDate(d.getDate() + 1)
    return d.toISOString().split('T')[0]
  }
  const [checkIn, setCheckIn] = useState(bookingState.checkIn || todayStr())
  const [checkOut, setCheckOut] = useState(bookingState.checkOut || tomorrowStr())

  const [adults, setAdults] = useState(bookingState.adults || 2)
  const children = bookingState.children || 0
  const [roomCount, setRoomCount] = useState(bookingState.roomCount || 1)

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
  const [guestName, setGuestName] = useState('')
  const [guestPhone, setGuestPhone] = useState('')
  const [guestEmail, setGuestEmail] = useState('')
  const [guestIdCard, setGuestIdCard] = useState('')
  const [guestCity, setGuestCity] = useState('Hà Nội')
  const [guestNotes, setGuestNotes] = useState('')

  // Dịch vụ bổ sung
  const [addons, setAddons] = useState({
    shuttle: Boolean(bookingState.airportShuttle),
    bbq: false,
    spa: false,
    insurance: Boolean(bookingState.insurance)
  })

  // Phương thức thanh toán
  const [paymentMethod, setPaymentMethod] = useState('vietqr')

  // Thẻ quốc tế form
  const [cardNumber, setCardNumber] = useState('')
  const [cardHolder, setCardHolder] = useState('')
  const [cardExpiry, setCardExpiry] = useState('')
  const [cardCvv, setCardCvv] = useState('')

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
  const [formErrors, setFormErrors] = useState({})

  // Thanh toán PayOS ngay tại bước 2
  const [createdBooking, setCreatedBooking] = useState(null)
  const [payStep, setPayStep] = useState('form') // 'form' | 'paying'
  const [payData, setPayData] = useState(null)
  const [statusChecking, setStatusChecking] = useState(false)

  // Cuộn đầu trang khi vào
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  // Bảng giá dịch vụ bổ sung
  const ADDON_PRICES = {
    shuttle: 350000,
    bbq: 600000,
    spa: 450000,
    insurance: 120000
  }

  // Tính toán tổng tiền
  const roomTotal = (room.priceNumber || 570000) * nights * roomCount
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
    const errors = {}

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
    else if (checkIn && checkOut && (dOut - dIn) / 86400000 > 60) errors.checkOut = 'Thời gian lưu trú không quá 60 ngày'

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
      alert('Vui lòng chọn phương thức thanh toán.')
      return
    }

    setIsSubmitting(true)
    setSubmitError('')

    try {
      // 1. Tạo booking
      if (!roomTypeId) {
        throw new Error('Không tìm thấy thông tin loại phòng từ hệ thống. Vui lòng tải lại trang.')
      }

      const bookingPayload = {
        CustomerName: guestName.trim(),
        CustomerEmail: guestEmail.trim(),
        CustomerPhone: guestPhone.trim(),
        CustomerAddress: guestCity.trim(),
        Note: guestNotes.trim(),
        CheckInDate: checkIn,
        CheckOutDate: checkOut,
        AdultCount: Number(adults),
        ChildCount: children,
        BabyCount: 0,
        RoomCount: Number(roomCount),
        RoomTypeId: roomTypeId,
        IsRoomAssigned: false,
        UnitPrice: room.priceNumber || 570000,
        Surcharge: addonsTotal,
        DiscountAmount: discountAmount,
        Deposit: 0,
        PaymentMethod: paymentMethod,
        RequireInvoice: false,
        IsVatIncluded: true,
        SpecialRequest: guestNotes.trim(),
        RoomIds: []
      }

      let created = createdBooking
      if (!created) {
        const bookingResponse = await axios.post('/api/public/bookings', bookingPayload)

        const responseData = bookingResponse.data.data
        if (bookingResponse.data.status !== 201 || !responseData) {
          console.error('Invalid response structure:', bookingResponse.data)
          const msg = bookingResponse.data.message || 'Khong the tao booking'
          throw new Error(msg)
        }

        created = {
          id: responseData.Id ?? responseData.id,
          code: responseData.BookingCode ?? responseData.bookingCode ?? responseData.code
        }

        if (!created.id) {
          console.error('Invalid response structure:', bookingResponse.data)
          const msg = bookingResponse.data.message || 'Khong the tao booking'
          throw new Error(msg)
        }
        setCreatedBooking(created)
      }

      sessionStorage.removeItem('current_booking')

      if (paymentMethod === 'vietqr') {
        // 2. Tạo link thanh toán PayOS -> hiện QR ngay tại bước 2
        const paymentResponse = await axios.post(`/api/public/bookings/${created.id}/payment/payos`)
        const pData = paymentResponse.data.data

        if (!pData || !pData.orderCode) {
          throw new Error('Không nhận được link thanh toán từ PayOS')
        }

        setPayData(pData)
        setPayStep('paying')
        window.scrollTo({ top: 0, behavior: 'smooth' })
      } else {
        // Thanh toán tại quầy: xác nhận luôn
        setBookingCode(created.code)
        setIsSuccess(true)
        window.scrollTo({ top: 0, behavior: 'smooth' })
      }
    } catch (error) {
      console.error('Booking error:', error)
      const message = error.response?.data?.message || error.message || 'Có lỗi xảy ra khi đặt phòng. Vui lòng thử lại.'
      setSubmitError(message)
      alert(message)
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
          setBookingCode(createdBooking?.code || '')
          setTimeout(() => {
            setIsSuccess(true)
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
  }, [payStep, payData, createdBooking])

  // Kiểm tra trạng thái thủ công
  const handleCheckPaymentStatus = async () => {
    if (!payData?.orderCode || statusChecking) return
    setStatusChecking(true)
    try {
      const res = await axios.get(`/api/public/bookings/payos-status/${payData.orderCode}`)
      const d = res.data?.data
      if (d && d.isPaid === true) {
        setBookingCode(createdBooking?.code || '')
        setIsSuccess(true)
        setPayStep('form')
        window.scrollTo({ top: 0, behavior: 'smooth' })
      } else {
        alert('Quý khách chưa thanh toán thành công. Vui lòng quét lại mã QR.')
      }
    } catch (err) {
      alert('Không kiểm tra được trạng thái thanh toán. Vui lòng thử lại.')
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
              <span>1. Chọn phòng nghỉ</span>
            </div>
            <span className="step-arrow">&gt;</span>
            <div className={`step-item ${!isSuccess ? 'active' : 'completed'}`}>
              <span className="step-num">2</span>
              <span>2. Thông tin & Thanh toán</span>
            </div>
            <span className="step-arrow">&gt;</span>
            <div className={`step-item ${isSuccess ? 'active' : ''}`}>
              <span className="step-num">3</span>
              <span>3. Xác nhận thành công</span>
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

              <div className="booking-code-badge">
                Mã xác nhận đặt phòng: <strong>{bookingCode}</strong>
              </div>

              <div className="success-receipt-box">
                <div className="receipt-row">
                  <span className="label">Hạng phòng:</span>
                  <span className="val">{room.name}</span>
                </div>
                <div className="receipt-row">
                  <span className="label">Thời gian lưu trú:</span>
                  <span className="val">{checkIn} &rarr; {checkOut} ({nights} đêm)</span>
                </div>
                <div className="receipt-row">
                  <span className="label">Số phòng:</span>
                  <span className="val">{roomCount} phòng</span>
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

              <div className="success-actions">
                <button
                  type="button"
                  className="btn-secondary-print"
                  onClick={() => window.print()}
                >
                  <FaPrint/> In hóa đơn xác nhận
                </button>
                <Link to="/" className="btn-primary-home">
                  Về trang chủ Resort
                </Link>
              </div>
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
                <div className="checkout-card">
                  <div className="checkout-card__header">
                    <div className="header-icon"><FaCalendarAlt/></div>
                    <h3>Thông Tin Lưu Trú</h3>
                  </div>

                  <div className="checkout-form-grid">
                    <div className="form-group-field">
                      <label>Ngày nhận phòng <span className="req">*</span></label>
                      <input
                        type="date"
                        value={checkIn}
                        min={todayStr()}
                        onChange={(e) => {
                          setCheckIn(e.target.value)
                          if (formErrors.checkIn) setFormErrors({ ...formErrors, checkIn: undefined })
                        }}
                      />
                      {formErrors.checkIn && <div className="field-error">{formErrors.checkIn}</div>}
                    </div>

                    <div className="form-group-field">
                      <label>Ngày trả phòng <span className="req">*</span></label>
                      <input
                        type="date"
                        value={checkOut}
                        min={checkIn}
                        onChange={(e) => {
                          setCheckOut(e.target.value)
                          if (formErrors.checkOut) setFormErrors({ ...formErrors, checkOut: undefined })
                        }}
                      />
                      {formErrors.checkOut && <div className="field-error">{formErrors.checkOut}</div>}
                    </div>

                    <div className="form-group-field">
                      <label>Số phòng <span className="req">*</span></label>
                      <input
                        type="number"
                        min="1"
                        value={roomCount}
                        onChange={(e) => {
                          setRoomCount(Number(e.target.value))
                          if (formErrors.roomCount) setFormErrors({ ...formErrors, roomCount: undefined })
                        }}
                      />
                      {formErrors.roomCount && <div className="field-error">{formErrors.roomCount}</div>}
                    </div>

                    <div className="form-group-field">
                      <label>Số người lớn <span className="req">*</span></label>
                      <input
                        type="number"
                        min="1"
                        value={adults}
                        onChange={(e) => {
                          setAdults(Number(e.target.value))
                          if (formErrors.adults) setFormErrors({ ...formErrors, adults: undefined })
                        }}
                      />
                      {formErrors.adults && <div className="field-error">{formErrors.adults}</div>}
                    </div>
                  </div>
                </div>

                {/* Card 3: Dịch vụ tiện ích nâng cao */}
                <div className="checkout-card">
                  <div className="checkout-card__header">
                    <div className="header-icon"><FaConciergeBell/></div>
                    <h3>Dịch Vụ Tiện Ích Bổ Sung</h3>
                  </div>

                  <div className="addons-grid">
                    <label className={`addon-item ${addons.shuttle ? 'selected' : ''}`}>
                      <input
                        type="checkbox"
                        checked={addons.shuttle}
                        onChange={(e) => setAddons({ ...addons, shuttle: e.target.checked })}
                      />
                      <div className="addon-info">
                        <div className="addon-name">Đưa đón sân bay khứ hồi</div>
                        <div className="addon-desc">Xe Limousine đưa đón tận nơi 2 chiều an toàn, tiện nghi</div>
                        <div className="addon-price">+350.000₫</div>
                      </div>
                    </label>

                    <label className={`addon-item ${addons.bbq ? 'selected' : ''}`}>
                      <input
                        type="checkbox"
                        checked={addons.bbq}
                        onChange={(e) => setAddons({ ...addons, bbq: e.target.checked })}
                      />
                      <div className="addon-info">
                        <div className="addon-name">Tiệc tối BBQ bên hồ</div>
                        <div className="addon-desc">Bữa tối lãng mạn hải sản & thịt nướng bên hồ bơi resort</div>
                        <div className="addon-price">+600.000₫</div>
                      </div>
                    </label>

                    <label className={`addon-item ${addons.spa ? 'selected' : ''}`}>
                      <input
                        type="checkbox"
                        checked={addons.spa}
                        onChange={(e) => setAddons({ ...addons, spa: e.target.checked })}
                      />
                      <div className="addon-info">
                        <div className="addon-name">Gói Spa thảo mộc 60 phút</div>
                        <div className="addon-desc">Thư giãn toàn thân với tinh dầu thiên nhiên Cố Đô</div>
                        <div className="addon-price">+450.000₫</div>
                      </div>
                    </label>

                    <label className={`addon-item ${addons.insurance ? 'selected' : ''}`}>
                      <input
                        type="checkbox"
                        checked={addons.insurance}
                        onChange={(e) => setAddons({ ...addons, insurance: e.target.checked })}
                      />
                      <div className="addon-info">
                        <div className="addon-name">Bảo hiểm du lịch nghỉ dưỡng</div>
                        <div className="addon-desc">Bảo vệ quyền lợi chuyến đi lên tới 200.000.000₫</div>
                        <div className="addon-price">+120.000₫</div>
                      </div>
                    </label>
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
                                    : (<QRCode value={payData.qrCode} size={220} bordered={false} icon="https://vdcd-hotel.vn/logo.png" iconSize={28}/>)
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
                                  <span className="val" style={{ userSelect: 'all' }}>Thanh toán booking {createdBooking?.code || ''}</span>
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
                                        <a href={payData.checkoutUrl} target="_blank" rel="noopener noreferrer" style={{ color: '#1e4752', fontWeight: 700 }}>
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
                              Chọn phương thức này để khách hàng <strong>quét mã QR VietQR</strong> chuyển khoản thanh toán ngay tại quầy. Sau khi quý khách nhấn <strong>Xác nhận đặt phòng &amp; thanh toán</strong>, hệ thống sẽ tạo mã QR hiển thị ngay tại đây, đồng thời cung cấp link thanh toán dự phòng.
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

                  {/* Room Preview */}
                  <div className="summary-card__room-preview">
                    <img src={room.images[0] || '/images/room_superior.jpg'} alt={room.name}/>
                    <div className="room-meta">
                      <h5>{room.name}</h5>
                      <div className="spec">{room.area}m² • {room.bed}</div>
                    </div>
                  </div>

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

                    <div className="calc-row">
                      <span>Số phòng:</span>
                      <span>{roomCount} phòng</span>
                    </div>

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
                <div className="trust-box">
                  <div className="trust-item">
                    <FaShieldAlt/> Bảo mật thanh toán mã hóa 256-bit SSL
                  </div>
                  <div className="trust-item">
                    <FaCheck/> Xác nhận giữ chỗ tức thì qua tin nhắn & email
                  </div>
                  <div className="trust-item">
                    <FaConciergeBell/> Hỗ trợ 24/7 qua hotline: +84 28 3822 0000
                  </div>
                </div>
              </aside>
            </form>
          </div>
          )}
    </div>
  )
}
