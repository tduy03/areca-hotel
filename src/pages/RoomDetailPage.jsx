import { useState, useEffect, useMemo } from 'react'
import { useParams, useHistory, Link } from 'react-router-dom'
import {
  FaUser,
  FaExpandArrowsAlt,
  FaBed,
  FaTree,
  FaChild,
  FaCheck,
  FaStar,
  FaTimes,
  FaChevronLeft,
  FaChevronRight,
  FaChevronDown,
  FaSearchPlus,
  FaAngleRight
} from 'react-icons/fa'
import { ROOMS_DATA, getRoomByIdOrSlug } from '../data/roomsData'
import './RoomDetailPage.scss'

export default function RoomDetailPage() {
  const { id } = useParams()
  const history = useHistory()

  // Lấy dữ liệu phòng theo param hoặc mặc định phòng Superior
  const room = useMemo(() => getRoomByIdOrSlug(id), [id])

  // Trạng thái Lightbox xem ảnh
  const [lightboxOpen, setLightboxOpen] = useState(false)
  const [lightboxIndex, setLightboxIndex] = useState(0)

  // Trạng thái Tab đặt phòng (booking / extra)
  const [activeTab, setActiveTab] = useState('booking')

  // Trạng thái form đặt phòng
  const [checkIn, setCheckIn] = useState('')
  const [checkOut, setCheckOut] = useState('')
  const [adults, setAdults] = useState(room.adults || 2)
  const [children, setChildren] = useState(room.children || 1)
  const [insurance, setInsurance] = useState(false)
  const [airportShuttle, setAirportShuttle] = useState(false)

  // Trạng thái Accordion Bảng giá
  const [ratesOpen, setRatesOpen] = useState(false)

  // Trạng thái Lịch
  const [calMonth, setCalMonth] = useState(new Date().getMonth())
  const [calYear, setCalYear] = useState(new Date().getFullYear())

  // Trạng thái đánh giá
  const [rating, setRating] = useState(5)
  const [hoverRating, setHoverRating] = useState(0)
  const [reviewName, setReviewName] = useState('')
  const [reviewEmail, setReviewEmail] = useState('')
  const [reviewComment, setReviewComment] = useState('')
  const [reviewSubmitted, setReviewSubmitted] = useState(false)

  // Modal xác nhận đặt phòng
  const [bookingSuccess, setBookingSuccess] = useState(false)

  // Cập nhật ngày mặc định nếu chưa có
  useEffect(() => {
    const today = new Date()
    const tomorrow = new Date()
    tomorrow.setDate(today.getDate() + 1)

    const formatISO = (d) => d.toISOString().split('T')[0]
    if (!checkIn) setCheckIn(formatISO(today))
    if (!checkOut) setCheckOut(formatISO(tomorrow))
  }, [])

  // Cuộn đầu trang khi chuyển phòng
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
    setAdults(room.adults || 2)
    setChildren(room.children || 1)
  }, [room.id])

  // Đóng lightbox khi nhấn Escape
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setLightboxOpen(false)
      if (e.key === 'ArrowLeft' && lightboxOpen) {
        setLightboxIndex((prev) => (prev > 0 ? prev - 1 : room.images.length - 1))
      }
      if (e.key === 'ArrowRight' && lightboxOpen) {
        setLightboxIndex((prev) => (prev < room.images.length - 1 ? prev + 1 : 0))
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [lightboxOpen, room.images])

  // Tạo dữ liệu ngày cho Lịch tháng
  const calendarDays = useMemo(() => {
    const firstDayIndex = new Date(calYear, calMonth, 1).getDay()
    // Chuyển Chủ nhật (0) thành vị trí 6 (Hai=0, Ba=1... CN=6)
    const adjustedStart = firstDayIndex === 0 ? 6 : firstDayIndex - 1
    const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate()
    const prevDaysInMonth = new Date(calYear, calMonth, 0).getDate()

    const days = []

    // Các ngày của tháng trước bù vào
    for (let i = adjustedStart - 1; i >= 0; i--) {
      days.push({
        dayNum: prevDaysInMonth - i,
        isCurrentMonth: false,
        dateStr: ''
      })
    }

    // Các ngày trong tháng này
    for (let d = 1; d <= daysInMonth; d++) {
      const monthStr = String(calMonth + 1).padStart(2, '0')
      const dayStr = String(d).padStart(2, '0')
      const dateStr = `${calYear}-${monthStr}-${dayStr}`
      days.push({
        dayNum: d,
        isCurrentMonth: true,
        dateStr,
        isBooked: d === 12 || d === 13 || d === 24, // Một vài ngày mẫu đã đặt
        rateShort: `${(room.priceNumber / 1000).toLocaleString('vi-VN')}k`
      })
    }

    // Bù các ngày tháng sau cho tròn 35 hoặc 42 ô
    const totalSlots = days.length > 35 ? 42 : 35
    const remaining = totalSlots - days.length
    for (let j = 1; j <= remaining; j++) {
      days.push({
        dayNum: j,
        isCurrentMonth: false,
        dateStr: ''
      })
    }

    return days
  }, [calYear, calMonth, room.priceNumber])

  const handlePrevMonth = () => {
    if (calMonth === 0) {
      setCalMonth(11)
      setCalYear((prev) => prev - 1)
    } else {
      setCalMonth((prev) => prev - 1)
    }
  }

  const handleNextMonth = () => {
    if (calMonth === 11) {
      setCalMonth(0)
      setCalYear((prev) => prev + 1)
    } else {
      setCalMonth((prev) => prev + 1)
    }
  }

  const handleResetMonth = () => {
    setCalMonth(new Date().getMonth())
    setCalYear(new Date().getFullYear())
  }

  const handleSelectCalendarDay = (item) => {
    if (!item.isCurrentMonth || item.isBooked) return
    setCheckIn(item.dateStr)

    // Tự động set checkout sau 1 ngày
    const nextDay = new Date(item.dateStr)
    nextDay.setDate(nextDay.getDate() + 1)
    setCheckOut(nextDay.toISOString().split('T')[0])
  }

  // Xử lý gửi đặt phòng -> chuyển hướng sang trang Checkout
  const handleBookingSubmit = (e) => {
    e.preventDefault()
    if (!checkIn || !checkOut) {
      alert('Vui lòng chọn ngày nhận phòng và trả phòng.')
      return
    }
    history.push('/checkout', {
      room,
      roomId: room.id,
      slug: room.slug,
      checkIn,
      checkOut,
      adults,
      children,
      insurance,
      airportShuttle
    })
  }

  // Xử lý gửi đánh giá
  const handleSubmitReview = (e) => {
    e.preventDefault()
    if (!reviewName.trim() || !reviewEmail.trim() || !reviewComment.trim()) {
      alert('Vui lòng điền đầy đủ các thông tin bắt buộc (*).')
      return
    }
    setReviewSubmitted(true)
    setReviewComment('')
  }

  // Các phòng gợi ý khác (loại trừ phòng hiện tại)
  const relatedRooms = useMemo(() => {
    return ROOMS_DATA.filter((r) => r.id !== room.id).slice(0, 3)
  }, [room.id])

  const monthNames = [
    'THÁNG 01', 'THÁNG 02', 'THÁNG 03', 'THÁNG 04', 'THÁNG 05', 'THÁNG 06',
    'THÁNG 07', 'THÁNG 08', 'THÁNG 09', 'THÁNG 10', 'THÁNG 11', 'THÁNG 12'
  ]

  return (
    <div className="room-detail-page">
      {/* 1. HERO BANNER & BREADCRUMB */}
      <section
        className="room-hero-banner"
        style={{ backgroundImage: `url(${room.images[0] || '/images/hero_bg.jpg'})` }}
      >
        <div className="room-hero-banner__overlay"/>
        <div className="room-hero-banner__content">
          <h1 className="room-hero-banner__title">{room.name}</h1>
          <nav className="room-hero-banner__breadcrumb">
            <Link to="/">Trang chủ</Link>
            <span className="sep">&gt;</span>
            <Link to="/#rooms">Hotel</Link>
            <span className="sep">&gt;</span>
            <span className="current">{room.name}</span>
          </nav>
        </div>
      </section>

      {/* 2. MAIN DETAIL CONTAINER */}
      <div className="room-detail-container">
        {/* ROOM TITLE & PRICE ROW */}
        <header className="room-main-header">
          <div className="room-main-header__top">
            <h2 className="room-main-header__title">{room.name}</h2>
            <div className="room-main-header__price">
              <span className="currency-symbol">đ</span>
              <span className="amount">{room.price}</span>
              <span className="unit">/ ĐÊM</span>
            </div>
          </div>

          <div className="room-main-header__meta-pills">
            <span className="meta-pill">
              <FaExpandArrowsAlt/> Diện tích: <b>{room.area}m²</b>
            </span>
            <span className="meta-pill">
              <FaBed/> Loại giường: <b>{room.bed}</b>
            </span>
            <span className="meta-pill">
              <FaTree/> Hướng: <b>{room.view}</b>
            </span>
            <span className="meta-pill">
              <FaUser/> Người lớn: <b>{room.adults}</b>
            </span>
            <span className="meta-pill">
              <FaChild/> Trẻ em: <b>{room.children}</b>
            </span>
          </div>
        </header>

        {/* 3. 5-PHOTO MOSAIC GALLERY */}
        <section className="room-gallery-mosaic">
          {/* Ảnh lớn bên trái */}
          <div
            className="room-gallery-mosaic__featured"
            onClick={() => { setLightboxIndex(0); setLightboxOpen(true) }}
          >
            <img src={room.images[0]} alt={room.name}/>
            <button
              className="gallery-featured-btn"
              title="Phóng to ảnh"
              onClick={(e) => {
                e.stopPropagation()
                setLightboxIndex(0)
                setLightboxOpen(true)
              }}
            >
              <FaSearchPlus/>
            </button>
          </div>

          {/* Lưới 4 ảnh nhỏ bên phải */}
          <div className="room-gallery-mosaic__thumbs">
            {room.images.slice(1, 5).map((imgUrl, idx) => (
              <div
                key={idx}
                className="gallery-thumb"
                onClick={() => { setLightboxIndex(idx + 1); setLightboxOpen(true) }}
              >
                <img src={imgUrl} alt={`${room.name} ${idx + 1}`}/>
                <div className="thumb-overlay">
                  <FaSearchPlus/>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 4. TWO-COLUMN LAYOUT (CONTENT + STICKY BOOKING CARD) */}
        <div className="room-body-layout">
          {/* CỘT TRÁI: THÔNG TIN CHI TIẾT */}
          <div className="room-main-info">
            {/* 4.1 Mô tả */}
            <section className="room-desc-section">
              <h3 className="section-heading">Mô tả</h3>
              <p className="section-desc">{room.desc}</p>
            </section>

            {/* 4.2 Tiện nghi cao cấp */}
            <section className="room-amenities-section">
              <h3 className="section-heading">Tiện nghi cao cấp</h3>
              <div className="amenities-grid">
                {room.amenities.map((item) => (
                  <div key={item.id} className="amenity-item">
                    <span className="amenity-check">✓</span>
                    <span>{item.label}</span>
                  </div>
                ))}
              </div>
            </section>

            {/* 4.3 Chính sách đặt phòng */}
            <section className="room-policies-section">
              <h3 className="section-heading">Chính sách đặt phòng</h3>
              <p className="section-desc" style={{ marginBottom: 12 }}>
                Quy định chung áp dụng cho tất cả khách đặt phòng tại Areca Resort & Spa nhằm đảm bảo kỳ nghỉ an toàn và tiện nghi nhất:
              </p>
              <ul className="policies-list">
                {room.policies.map((p, idx) => (
                  <li key={idx}>{p}</li>
                ))}
              </ul>
            </section>

            {/* 4.4 Phòng có sẵn (Calendar) */}
            <section className="room-calendar-section">
              <h3 className="section-heading">Phòng có sẵn</h3>
              <div className="availability-calendar-card">
                <div className="availability-calendar-card__nav">
                  <div className="nav-buttons">
                    <button className="arrow-btn" onClick={handlePrevMonth} title="Tháng trước">
                      <FaChevronLeft/>
                    </button>
                    <button className="arrow-btn" onClick={handleNextMonth} title="Tháng sau">
                      <FaChevronRight/>
                    </button>
                    <button onClick={handleResetMonth}>Hôm nay</button>
                  </div>
                  <div className="current-month-label">
                    {monthNames[calMonth]} {calYear}
                  </div>
                </div>

                <div className="availability-calendar-card__weekdays">
                  <div>Hai</div>
                  <div>Ba</div>
                  <div>Tư</div>
                  <div>Năm</div>
                  <div>Sáu</div>
                  <div>Bảy</div>
                  <div>CN</div>
                </div>

                <div className="availability-calendar-card__days-grid">
                  {calendarDays.map((item, idx) => {
                    const isSelected = item.isCurrentMonth && (item.dateStr === checkIn || item.dateStr === checkOut)
                    return (
                      <div
                        key={idx}
                        className={`calendar-day-cell ${
                          !item.isCurrentMonth ? 'other-month' : ''
                        } ${isSelected ? 'selected' : ''} ${item.isBooked ? 'booked' : ''}`}
                        onClick={() => handleSelectCalendarDay(item)}
                      >
                        <span className="day-num">{item.dayNum}</span>
                        {item.isCurrentMonth && !item.isBooked && (
                          <span className="day-rate">{item.rateShort}</span>
                        )}
                        {item.isBooked && <span className="day-rate">Đã đặt</span>}
                      </div>
                    )
                  })}
                </div>

                <div className="availability-calendar-card__legend">
                  <span className="legend-item">
                    <span className="color-box selected"/> Hiện tại / Chọn
                  </span>
                  <span className="legend-item">
                    <span className="color-box booked"/> Đã đặt
                  </span>
                  <span className="legend-item">
                    <span className="color-box available"/> Còn trống
                  </span>
                </div>
              </div>
            </section>

            {/* 4.5 Đánh giá (Reviews) */}
            <section className="room-reviews-section">
              <h3 className="section-heading">Đánh giá</h3>
              <div className="no-reviews-text">Chưa có đánh giá nào.</div>

              <div className="review-invitation">
                Hãy là người đầu tiên đánh giá “{room.name}”
              </div>

              {reviewSubmitted
                ? (
                  <div
                    style={{
                      padding: '16px 20px',
                      background: '#f0fdf4',
                      border: '1px solid #bbf7d0',
                      borderRadius: 8,
                      color: '#166534',
                      fontWeight: 600,
                      marginBottom: 20
                    }}
                  >
                    Cảm ơn bạn đã gửi đánh giá! Ý kiến của bạn đã được ghi nhận và sẽ hiển thị sau khi kiểm duyệt.
                  </div>
                  )
                : null}

              <div className="star-rating-picker">
                <label>Đánh giá của bạn *</label>
                <div className="stars-row">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      type="button"
                      key={star}
                      className={`star-btn ${
                        (hoverRating || rating) >= star ? 'active' : ''
                      }`}
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(0)}
                      onClick={() => setRating(star)}
                    >
                      <FaStar/>
                    </button>
                  ))}
                </div>
              </div>

              <div className="review-privacy-note">
                Email của bạn sẽ không được hiển thị công khai. Các trường bắt buộc được đánh dấu *
              </div>

              <form className="review-form" onSubmit={handleSubmitReview}>
                <div className="form-row">
                  <div className="form-group">
                    <label>Họ và tên *</label>
                    <input
                      type="text"
                      placeholder="Ví dụ: Nguyễn Văn A"
                      value={reviewName}
                      onChange={(e) => setReviewName(e.target.value)}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Địa chỉ email *</label>
                    <input
                      type="email"
                      placeholder="email@example.com"
                      value={reviewEmail}
                      onChange={(e) => setReviewEmail(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>Nhận xét của bạn *</label>
                  <textarea
                    placeholder="Chia sẻ trải nghiệm nghỉ dưỡng của bạn tại căn phòng này..."
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    required
                  />
                </div>

                <button type="submit" className="btn-submit-review">
                  GỬI ĐÁNH GIÁ
                </button>
              </form>
            </section>
          </div>

          {/* CỘT PHẢI: STICKY BOOKING CARD */}
          <aside className="room-sticky-sidebar">
            <div className="booking-card">
              {/* TABS ĐẶT PHÒNG */}
              <div className="booking-card__tabs">
                <button
                  type="button"
                  className={activeTab === 'booking' ? 'active' : ''}
                  onClick={() => setActiveTab('booking')}
                >
                  Đặt phòng
                </button>
                <button
                  type="button"
                  className={activeTab === 'extra' ? 'active' : ''}
                  onClick={() => setActiveTab('extra')}
                >
                  Yêu cầu thêm
                </button>
              </div>

              <div className="booking-card__body">
                <form onSubmit={handleBookingSubmit}>
                  {/* Nhận phòng & Trả phòng */}
                  <div className="booking-field-row">
                    <div className="booking-field">
                      <label>Nhận phòng</label>
                      <input
                        type="date"
                        value={checkIn}
                        onChange={(e) => setCheckIn(e.target.value)}
                        required
                      />
                    </div>
                    <div className="booking-field">
                      <label>Trả phòng</label>
                      <input
                        type="date"
                        value={checkOut}
                        onChange={(e) => setCheckOut(e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  {/* Người lớn & Trẻ em */}
                  <div className="booking-field-row">
                    <div className="booking-field">
                      <label>Người lớn</label>
                      <select
                        value={adults}
                        onChange={(e) => setAdults(Number(e.target.value))}
                      >
                        {[1, 2, 3, 4, 5, 6].map((n) => (
                          <option key={n} value={n}>
                            {n} Người lớn
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="booking-field">
                      <label>Trẻ em</label>
                      <select
                        value={children}
                        onChange={(e) => setChildren(Number(e.target.value))}
                      >
                        {[0, 1, 2, 3, 4].map((n) => (
                          <option key={n} value={n}>
                            {n} Trẻ em
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Tùy chọn dịch vụ */}
                  <div className="booking-extra-pills">
                    <button
                      type="button"
                      className={insurance ? 'active' : ''}
                      onClick={() => setInsurance(!insurance)}
                    >
                      {insurance ? '✓ ' : '+ '} Thêm bảo hiểm
                    </button>
                    <button
                      type="button"
                      className={airportShuttle ? 'active' : ''}
                      onClick={() => setAirportShuttle(!airportShuttle)}
                    >
                      {airportShuttle ? '✓ ' : '+ '} Đưa đón sân bay
                    </button>
                  </div>

                  {/* Nút Đặt ngay */}
                  <button type="submit" className="btn-booking-submit">
                    ĐẶT NGAY
                  </button>
                </form>
              </div>
            </div>

            {/* ACCORDION BẢNG GIÁ */}
            <div className="rates-accordion">
              <button
                type="button"
                className="rates-accordion__header"
                onClick={() => setRatesOpen(!ratesOpen)}
              >
                <span>Bảng giá chi tiết</span>
                <FaChevronDown className={`caret-icon ${ratesOpen ? 'open' : ''}`}/>
              </button>

              {ratesOpen && (
                <div className="rates-accordion__content">
                  {room.rates.map((rate, idx) => (
                    <div key={idx} className="rate-row">
                      <span className="rate-day">{rate.day}</span>
                      <span className="rate-price">{rate.price}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </aside>
        </div>

        {/* 5. "PHÒNG KHÁC" (RELATED ROOMS) */}
        <section className="related-rooms-section">
          <div className="related-heading-wrap">
            <h2>PHÒNG KHÁC</h2>
            <div className="heading-bar"/>
          </div>

          <div className="related-rooms-grid">
            {relatedRooms.map((item) => (
              <div key={item.id} className="related-room-card">
                <div className="card-thumb">
                  <img src={item.images[0]} alt={item.name}/>
                </div>
                <div className="card-info">
                  <h4 className="card-title">{item.name}</h4>
                  <div className="card-meta-row">
                    <span>
                      <FaUser/> Người lớn: {item.adults}
                    </span>
                    <span>
                      <FaExpandArrowsAlt/> Diện tích: {item.area}m²
                    </span>
                  </div>
                  <p className="card-desc">{item.desc}</p>
                  <div className="card-price-row">
                    <span className="highlight">{item.price}</span>{' '}
                    <span className="unit">/ đêm</span>
                  </div>
                  <button
                    type="button"
                    className="btn-view-room"
                    onClick={() => history.push(`/rooms/${item.slug}`)}
                  >
                    XEM PHÒNG <FaAngleRight/>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* 6. LIGHTBOX MODAL */}
      {lightboxOpen && (
        <div className="room-lightbox-modal" onClick={() => setLightboxOpen(false)}>
          <button
            type="button"
            className="room-lightbox-modal__close"
            onClick={() => setLightboxOpen(false)}
          >
            <FaTimes/>
          </button>
          <button
            type="button"
            className="room-lightbox-modal__arrow prev"
            onClick={(e) => {
              e.stopPropagation()
              setLightboxIndex((prev) => (prev > 0 ? prev - 1 : room.images.length - 1))
            }}
          >
            <FaChevronLeft/>
          </button>
          <button
            type="button"
            className="room-lightbox-modal__arrow next"
            onClick={(e) => {
              e.stopPropagation()
              setLightboxIndex((prev) => (prev < room.images.length - 1 ? prev + 1 : 0))
            }}
          >
            <FaChevronRight/>
          </button>
          <div
            className="room-lightbox-modal__content"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={room.images[lightboxIndex]}
              alt={`${room.name} ${lightboxIndex + 1}`}
            />
            <div className="lightbox-caption">
              {room.name} — Hình ảnh {lightboxIndex + 1} / {room.images.length}
            </div>
          </div>
        </div>
      )}

      {/* 7. BOOKING SUCCESS MODAL */}
      {bookingSuccess && (
        <div
          className="room-lightbox-modal"
          onClick={() => setBookingSuccess(false)}
        >
          <div
            style={{
              background: '#ffffff',
              borderRadius: 16,
              maxWidth: 520,
              width: '90%',
              padding: '36px 30px',
              textAlign: 'center',
              boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
              position: 'relative'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              style={{
                position: 'absolute',
                top: 14,
                right: 16,
                background: 'transparent',
                border: 'none',
                fontSize: 20,
                color: '#64748b',
                cursor: 'pointer'
              }}
              onClick={() => setBookingSuccess(false)}
            >
              <FaTimes/>
            </button>

            <div
              style={{
                width: 64,
                height: 64,
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #f5c842 0%, #e8a700 100%)',
                color: '#0e242a',
                display: 'grid',
                placeItems: 'center',
                fontSize: 26,
                margin: '0 auto 18px',
                boxShadow: '0 6px 20px rgba(232, 167, 0, 0.4)'
              }}
            >
              <FaCheck/>
            </div>

            <h3 style={{ fontSize: 24, fontWeight: 700, color: '#163540', marginBottom: 8 }}>
              Yêu Cầu Đặt Phòng Đã Gửi!
            </h3>
            <p style={{ fontSize: 14.5, color: '#5d6d79', marginBottom: 20, lineHeight: 1.6 }}>
              Cảm ơn quý khách đã lựa chọn <b>Areca Resort & Spa</b>. Bộ phận Lễ tân sẽ liên hệ qua điện thoại trong vòng 15 phút để xác nhận chi tiết đặt phòng.
            </p>

            <div
              style={{
                background: '#faf8f5',
                border: '1px solid #ede7da',
                borderRadius: 10,
                padding: '16px 18px',
                textAlign: 'left',
                fontSize: 14,
                color: '#334155',
                marginBottom: 24
              }}
            >
              <div style={{ marginBottom: 6 }}>
                Phòng: <strong style={{ color: '#163540' }}>{room.name}</strong>
              </div>
              <div style={{ marginBottom: 6 }}>
                Thời gian: <strong>{checkIn}</strong> đến <strong>{checkOut}</strong>
              </div>
              <div style={{ marginBottom: 6 }}>
                Số khách: <strong>{adults} Người lớn, {children} Trẻ em</strong>
              </div>
              <div>
                Đơn giá: <strong style={{ color: '#e8a700' }}>{room.price} / đêm</strong>
              </div>
            </div>

            <button
              type="button"
              style={{
                background: '#1e4752',
                color: '#ffffff',
                border: 'none',
                padding: '12px 32px',
                borderRadius: 8,
                fontSize: 14.5,
                fontWeight: 700,
                cursor: 'pointer',
                transition: 'all 0.2s ease'
              }}
              onClick={() => setBookingSuccess(false)}
            >
              HOÀN TẤT
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
