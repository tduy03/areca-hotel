import { useEffect, useState } from 'react'
import { useHistory } from 'react-router-dom'
import axios from 'axios'
import {
  FaCalendarAlt,
  FaUserFriends,
  FaChild,
  FaSearch,
  FaArrowRight
} from 'react-icons/fa'

const AMENITIES = [
  {
    id: 'transfer',
    label: 'Đưa Đón Cao Cấp',
    sub: 'Sân bay & Tham quan',
    note: 'Đưa đón tận nơi 24/7, xe limousine riêng theo yêu cầu của quý khách',
    badge: 'Dịch vụ 24/7',
    image: '/images/amenity_transfer.jpg',
    icon: (
      <svg width="24" height="24" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M8 26l3-10a3 3 0 0 1 3-2h20a3 3 0 0 1 3 2l3 10"/>
        <rect x="6" y="26" width="36" height="11" rx="3"/>
        <circle cx="14" cy="37" r="3"/>
        <circle cx="34" cy="37" r="3"/>
        <path d="M14 26v-9"/>
        <path d="M34 26v-9"/>
        <path d="M20 20h8"/>
      </svg>
    )
  },
  {
    id: 'spa',
    label: 'Spa & Trị Liệu',
    sub: 'Thư giãn & Phục hồi',
    note: 'Liệu trình thảo dược tự nhiên, xông hơi đá muối dưỡng sinh sâu',
    badge: 'Thư giãn tối đa',
    image: '/images/services/service_spa.jpg',
    icon: (
      <svg width="24" height="24" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M24 10c-3 5-7 12-5 18 2 3 5 4 5 4s3-1 5-4c2-6-2-13-5-18z"/>
        <path d="M19 22c-5 1-9 5-9 10 4 1 8-1 11-4"/>
        <path d="M29 22c5 1 9 5 9 10-4 1-8-1-11-4"/>
        <path d="M12 38c7-2 17-2 24 0"/>
      </svg>
    )
  },
  {
    id: 'wifi',
    label: 'Wifi Tốc Độ Cao',
    sub: 'Kết nối toàn khu',
    note: 'Đường truyền cáp quang riêng, phủ sóng mạnh mẽ khắp phòng nghỉ & sân vườn',
    badge: 'Miễn phí 100%',
    image: '/images/amenity_wifi.jpg',
    icon: (
      <svg width="24" height="24" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M10 18c8-7 20-7 28 0"/>
        <path d="M15 23c5-5 13-5 18 0"/>
        <path d="M20 28c2.5-2.5 5.5-2.5 8 0"/>
        <circle cx="24" cy="35" r="2.5" fill="currentColor"/>
      </svg>
    )
  },
  {
    id: 'gym',
    label: 'Phòng Gym & Yoga',
    sub: 'Thể hình & Tái tạo',
    note: 'Trang thiết bị chuẩn quốc tế, không gian thoáng đãng ngắm trọn thiên nhiên',
    badge: '06:00 - 22:00',
    image: '/images/amenity_gym.jpg',
    icon: (
      <svg width="24" height="24" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M8 16v16M14 12v24M8 24h6M34 12v24M40 16v16M34 24h6M14 24h20"/>
        <rect x="20" y="21" width="8" height="6" rx="1"/>
      </svg>
    )
  },
  {
    id: 'restaurant',
    label: 'Nhà Hàng Ẩm Thực',
    sub: 'Tinh hoa Á - Âu',
    note: 'Đặc sản non nước Ninh Bình & món ăn quốc tế từ bếp trưởng hàng đầu',
    badge: 'Phục vụ cả ngày',
    image: '/images/services/service_teahouse.jpg',
    icon: (
      <svg width="24" height="24" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M10 32h28"/>
        <path d="M12 32c0-8 5.5-15 12-15s12 7 12 15"/>
        <path d="M24 13v4"/>
        <circle cx="24" cy="12" r="2"/>
        <path d="M8 37h32c0 2-2 4-5 4H13c-3 0-5-2-5-4z"/>
      </svg>
    )
  },
  {
    id: 'pool',
    label: 'Bể Bơi Bốn Mùa',
    sub: 'Hồ bơi vô cực view núi',
    note: 'Nước ấm điều hòa nhiệt độ bốn mùa, khu ghế tắm nắng ngắm hoàng hôn',
    badge: 'Nước ấm 4 mùa',
    image: '/images/hotel_pool.jpg',
    icon: (
      <svg width="24" height="24" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M15 12v18M27 12v18"/>
        <path d="M15 17h12M15 23h12"/>
        <path d="M12 12a3 3 0 0 1 3-3c2 0 3 1.5 3 3"/>
        <path d="M24 12a3 3 0 0 1 3-3c2 0 3 1.5 3 3"/>
        <path d="M6 35c4-2 8 2 12 0s8-2 12 0 8 2 12 0"/>
        <path d="M6 41c4-2 8 2 12 0s8-2 12 0 8 2 12 0"/>
      </svg>
    )
  }
]

export default function BookingSection() {
  const history = useHistory()
  const [content, setContent] = useState({})
  const todayStr = new Date().toISOString().split('T')[0]

  const [form, setForm] = useState({
    checkIn: '',
    checkOut: '',
    adults: '1',
    children: '0'
  })
  useEffect(() => {
    axios.get('/api/public/site-contents/home')
      .then((response) => setContent(JSON.parse(response.data?.data || '{}')))
      .catch(() => {})
  }, [])
  const amenities = Array.isArray(content.amenities) && content.amenities.length
    ? content.amenities
    : AMENITIES

  const handleSubmit = (e) => {
    e.preventDefault()

    const params = new URLSearchParams()
    if (form.checkIn) params.set('checkIn', form.checkIn)
    if (form.checkOut) params.set('checkOut', form.checkOut)
    if (form.adults) params.set('adults', form.adults)
    if (form.children) params.set('children', form.children)

    history.push(`/rooms?${params.toString()}`)
  }

  const handleOpenPicker = (e) => {
    const input = e.currentTarget.querySelector('input')
    if (input && typeof input.showPicker === 'function') {
      try {
        input.showPicker()
      } catch (_) {}
    }
  }

  return (
    <section className="booking-section-wrapper" id="booking">
      {/* 1. Floating Luxury Emerald Booking Bar */}
      <div className="container">
        <div className="quick-booking-card">
          <div className="quick-booking-header">
            <div className="quick-booking-eyebrow">
              <span className="eyebrow-line"/>
              <span className="quick-booking-subtitle">TÌM KIẾM PHÒNG</span>
              <span className="eyebrow-line"/>
            </div>
            <h2 className="quick-booking-title">
              CHÀO MỪNG ĐẾN VỚI <span className="title-highlight">ARECA RESORT</span>
            </h2>
          </div>

          <form className="quick-booking-form" onSubmit={handleSubmit}>
            {/* Field 1: Nhận phòng */}
            <div className="quick-field-box" onClick={handleOpenPicker}>
              <div className="quick-field-header">
                <FaCalendarAlt className="quick-field-icon"/>
                <label className="quick-field-label">Nhận phòng</label>
              </div>
              <div className="quick-input-wrap">
                <input
                  type="date"
                  className="quick-input-date"
                  value={form.checkIn}
                  min={todayStr}
                  onChange={(e) => setForm({ ...form, checkIn: e.target.value })}
                  placeholder="Chọn ngày"
                />
              </div>
            </div>

            {/* Field 2: Trả phòng */}
            <div className="quick-field-box" onClick={handleOpenPicker}>
              <div className="quick-field-header">
                <FaCalendarAlt className="quick-field-icon"/>
                <label className="quick-field-label">Trả phòng</label>
              </div>
              <div className="quick-input-wrap">
                <input
                  type="date"
                  className="quick-input-date"
                  value={form.checkOut}
                  min={form.checkIn || todayStr}
                  onChange={(e) => setForm({ ...form, checkOut: e.target.value })}
                  placeholder="Chọn ngày"
                />
              </div>
            </div>

            {/* Field 3: Người lớn */}
            <div className="quick-field-box quick-field-compact">
              <div className="quick-field-header">
                <FaUserFriends className="quick-field-icon"/>
                <label className="quick-field-label">Người lớn</label>
              </div>
              <div className="quick-input-wrap">
                <select
                  className="quick-select"
                  value={form.adults}
                  onChange={(e) => setForm({ ...form, adults: e.target.value })}
                >
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                    <option key={n} value={n}>
                      {n} Người lớn
                    </option>
                  ))}
                </select>
                <span className="quick-select-arrow">▾</span>
              </div>
            </div>

            {/* Field 4: Trẻ em */}
            <div className="quick-field-box quick-field-compact">
              <div className="quick-field-header">
                <FaChild className="quick-field-icon"/>
                <label className="quick-field-label">Trẻ em</label>
              </div>
              <div className="quick-input-wrap">
                <select
                  className="quick-select"
                  value={form.children}
                  onChange={(e) => setForm({ ...form, children: e.target.value })}
                >
                  {[0, 1, 2, 3, 4, 5].map((n) => (
                    <option key={n} value={n}>
                      {n} Trẻ em
                    </option>
                  ))}
                </select>
                <span className="quick-select-arrow">▾</span>
              </div>
            </div>

            {/* Submit button */}
            <button type="submit" className="btn-quick-search">
              <FaSearch className="btn-search-icon"/>
              <span>Tìm kiếm</span>
              <FaArrowRight className="btn-search-arrow"/>
            </button>
          </form>
        </div>
      </div>

      {/* 2. Six Luxury Amenity Cards */}
      <div className="booking-amenities-section">
        <div className="container">
          <div className="amenities-grid-6">
            {amenities.map((item) => (
              <div key={item.id} className="amenity-card" tabIndex={0}>
                {/* Image Media with Badge & Floating Icon */}
                <div className="amenity-card-media">
                  <img
                    src={item.image}
                    alt={item.label}
                    className="amenity-card-img"
                    loading="lazy"
                  />
                  <div className="amenity-media-overlay"/>
                  <span className="amenity-badge">{item.badge}</span>
                </div>

                {/* Content & Notes */}
                <div className="amenity-content">
                  <div className="amenity-info">
                    <h3 className="amenity-label">{item.label}</h3>
                    <span className="amenity-sub">{item.sub}</span>
                  </div>
                  <p className="amenity-note">{item.note}</p>
                </div>

                {/* Mirror Glass Shine Effect (Hover tráng gương) */}
                <div className="amenity-mirror-sheen" aria-hidden="true"/>
                <div className="amenity-mirror-glare" aria-hidden="true"/>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
