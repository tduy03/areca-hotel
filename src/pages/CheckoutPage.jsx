import { useState, useMemo, useEffect } from 'react'
import { useLocation, useHistory, Link } from 'react-router-dom'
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
  FaGift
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
  const checkIn = bookingState.checkIn || new Date().toISOString().split('T')[0]
  const checkOut = useMemo(() => {
    if (bookingState.checkOut) return bookingState.checkOut
    const tomorrow = new Date()
    tomorrow.setDate(tomorrow.getDate() + 1)
    return tomorrow.toISOString().split('T')[0]
  }, [bookingState.checkOut])

  const adults = bookingState.adults || 2
  const children = bookingState.children || 0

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

  // Trạng thái hoàn tất đặt phòng
  const [isSuccess, setIsSuccess] = useState(false)
  const [bookingCode, setBookingCode] = useState('')
  const [copied, setCopied] = useState(false)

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
  const roomTotal = (room.priceNumber || 570000) * nights
  const addonsTotal = Object.entries(addons).reduce((sum, [key, val]) => {
    return val ? sum + (ADDON_PRICES[key] || 0) : sum
  }, 0)
  const taxAndFees = Math.round(roomTotal * 0.13) // 5% service fee + 8% VAT
  const discountAmount = Math.round((roomTotal + addonsTotal) * (discountPercent / 100))
  const grandTotal = Math.max(0, roomTotal + addonsTotal + taxAndFees - discountAmount)

  // Format tiền tệ VNĐ
  const formatVND = (num) => `${num.toLocaleString('vi-VN')}₫`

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

  // Xử lý gửi đơn đặt phòng
  const handleSubmitBooking = (e) => {
    e.preventDefault()
    if (!guestName.trim() || !guestPhone.trim() || !guestEmail.trim()) {
      alert('Vui lòng điền đầy đủ các thông tin liên hệ bắt buộc (*).')
      return
    }
    if (!agreeTerms) {
      alert('Quý khách vui lòng đồng ý với Điều khoản và Chính sách của resort.')
      return
    }

    // Sinh mã đặt phòng ngẫu nhiên
    const randomCode = `ARC-${Math.floor(100000 + Math.random() * 900000)}`
    setBookingCode(randomCode)
    setIsSuccess(true)
    sessionStorage.removeItem('current_booking')
    window.scrollTo({ top: 0, behavior: 'smooth' })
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
      {isSuccess ? (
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
                <span className="label">Số lượng khách:</span>
                <span className="val">{adults} Người lớn, {children} Trẻ em</span>
              </div>
              <div className="receipt-row">
                <span className="label">Phương thức thanh toán:</span>
                <span className="val">
                  {paymentMethod === 'vietqr' && 'Chuyển khoản Ngân hàng VietQR'}
                  {paymentMethod === 'card' && 'Thẻ Quốc tế (Visa/Mastercard)'}
                  {paymentMethod === 'ewallet' && 'Ví điện tử MoMo / VNPay'}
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
      ) : (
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
                      onChange={(e) => setGuestName(e.target.value)}
                      required
                    />
                  </div>

                  <div className="form-group-field">
                    <label>Số điện thoại liên hệ <span className="req">*</span></label>
                    <input
                      type="tel"
                      placeholder="Ví dụ: 0912 345 678"
                      value={guestPhone}
                      onChange={(e) => setGuestPhone(e.target.value)}
                      required
                    />
                  </div>

                  <div className="form-group-field">
                    <label>Địa chỉ Email nhận vé <span className="req">*</span></label>
                    <input
                      type="email"
                      placeholder="email@domain.com"
                      value={guestEmail}
                      onChange={(e) => setGuestEmail(e.target.value)}
                      required
                    />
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

              {/* Card 2: Dịch vụ tiện ích nâng cao */}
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

              {/* Card 3: Phương thức thanh toán */}
              <div className="checkout-card">
                <div className="checkout-card__header">
                  <div className="header-icon"><FaCreditCard/></div>
                  <h3>Phương Thức Thanh Toán</h3>
                </div>

                {/* 4 Payment Options Tabs */}
                <div className="payment-methods-tabs">
                  <div
                    className={`payment-tab-btn ${paymentMethod === 'vietqr' ? 'active' : ''}`}
                    onClick={() => setPaymentMethod('vietqr')}
                  >
                    <FaQrcode className="tab-icon"/>
                    <span className="tab-title">Chuyển khoản VietQR</span>
                  </div>

                  <div
                    className={`payment-tab-btn ${paymentMethod === 'card' ? 'active' : ''}`}
                    onClick={() => setPaymentMethod('card')}
                  >
                    <FaCreditCard className="tab-icon"/>
                    <span className="tab-title">Thẻ Quốc tế (Visa/Master)</span>
                  </div>

                  <div
                    className={`payment-tab-btn ${paymentMethod === 'ewallet' ? 'active' : ''}`}
                    onClick={() => setPaymentMethod('ewallet')}
                  >
                    <FaWallet className="tab-icon"/>
                    <span className="tab-title">Ví điện tử MoMo/VNPay</span>
                  </div>

                  <div
                    className={`payment-tab-btn ${paymentMethod === 'hotel' ? 'active' : ''}`}
                    onClick={() => setPaymentMethod('hotel')}
                  >
                    <FaHotel className="tab-icon"/>
                    <span className="tab-title">Tại quầy Lễ tân</span>
                  </div>
                </div>

                {/* Tab 1: VietQR */}
                {paymentMethod === 'vietqr' && (
                  <div className="payment-panel">
                    <div className="vietqr-box">
                      <div className="qr-image-wrap">
                        <img
                          src={`https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=2a9900020101021238570010A0000007270127000697042201131088686868880208QRIBFTTA5303704540${grandTotal}5802VN62180814ARECARESORT`}
                          alt="VietQR Code"
                        />
                      </div>
                      <div className="qr-bank-details">
                        <div className="bank-brand">Ngân hàng TMCP Quân Đội (MB Bank)</div>
                        <div className="bank-row">
                          <span className="label">Số tài khoản:</span>
                          <span className="val">
                            108868686888
                            <button
                              type="button"
                              className="copy-btn"
                              onClick={() => handleCopy('108868686888')}
                              title="Sao chép"
                            >
                              <FaCopy/> {copied ? 'Đã chép' : 'Sao chép'}
                            </button>
                          </span>
                        </div>
                        <div className="bank-row">
                          <span className="label">Chủ tài khoản:</span>
                          <span className="val">CONG TY CO PHAN ARECA RESORT</span>
                        </div>
                        <div className="bank-row">
                          <span className="label">Số tiền:</span>
                          <span className="val" style={{ color: '#e8a700' }}>{formatVND(grandTotal)}</span>
                        </div>
                        <div className="bank-row">
                          <span className="label">Nội dung CK:</span>
                          <span className="val">DP ARECA {guestPhone.slice(-4) || '8888'}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Tab 2: Thẻ Quốc tế */}
                {paymentMethod === 'card' && (
                  <div className="payment-panel">
                    <div className="card-inputs-grid">
                      <div className="form-group-field" style={{ gridColumn: '1 / -1' }}>
                        <label>Số thẻ tín dụng / ghi nợ <span className="req">*</span></label>
                        <input
                          type="text"
                          placeholder="4111 2222 3333 4444"
                          maxLength="19"
                          value={cardNumber}
                          onChange={(e) => setCardNumber(e.target.value)}
                        />
                      </div>
                      <div className="form-group-field" style={{ gridColumn: '1 / 2' }}>
                        <label>Tên in trên thẻ <span className="req">*</span></label>
                        <input
                          type="text"
                          placeholder="NGUYEN VAN A"
                          value={cardHolder}
                          onChange={(e) => setCardHolder(e.target.value.toUpperCase())}
                        />
                      </div>
                      <div className="form-group-field">
                        <label>Hết hạn (MM/YY)</label>
                        <input
                          type="text"
                          placeholder="MM/YY"
                          maxLength="5"
                          value={cardExpiry}
                          onChange={(e) => setCardExpiry(e.target.value)}
                        />
                      </div>
                      <div className="form-group-field">
                        <label>Mã CVV/CVC</label>
                        <input
                          type="password"
                          placeholder="123"
                          maxLength="4"
                          value={cardCvv}
                          onChange={(e) => setCardCvv(e.target.value)}
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* Tab 3: Ví điện tử */}
                {paymentMethod === 'ewallet' && (
                  <div className="payment-panel">
                    <p style={{ margin: '0 0 14px', fontSize: 14, color: '#4a5c6d' }}>
                      Quý khách sẽ được chuyển hướng sang cổng thanh toán quét mã QR của ví điện tử:
                    </p>
                    <div className="ewallet-options">
                      <div className="ewallet-badge">
                        <span style={{ color: '#d82d8b', fontSize: 20, fontWeight: 800 }}>M</span> MoMo Pay
                      </div>
                      <div className="ewallet-badge">
                        <span style={{ color: '#005baa', fontSize: 20, fontWeight: 800 }}>V</span> VNPAY-QR
                      </div>
                      <div className="ewallet-badge">
                        <span style={{ color: '#008fe5', fontSize: 20, fontWeight: 800 }}>Z</span> ZaloPay
                      </div>
                    </div>
                  </div>
                )}

                {/* Tab 4: Tại quầy Lễ tân */}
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
                <label className="terms-check">
                  <input
                    type="checkbox"
                    checked={agreeTerms}
                    onChange={(e) => setAgreeTerms(e.target.checked)}
                  />
                  <span>
                    Tôi đã đọc và đồng ý với các <a href="#policy">Quy chế đặt phòng</a> và <a href="#terms">Chính sách hủy phòng</a> của Areca Resort & Spa.
                  </span>
                </label>

                <button type="submit" className="btn-confirm-checkout">
                  <FaLock/> XÁC NHẬN ĐẶT PHÒNG & THANH TOÁN
                </button>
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
