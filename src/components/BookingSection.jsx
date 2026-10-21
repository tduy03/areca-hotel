import { useState } from 'react'
import { useHistory } from 'react-router-dom'

export default function BookingSection() {
  const history = useHistory()
  const [form, setForm] = useState({
    checkIn: '',
    checkOut: '',
    adults: '1',
    children: '0'
  })

  const handleSubmit = (e) => {
    e.preventDefault()

    const params = new URLSearchParams()
    if (form.checkIn) params.set('checkIn', form.checkIn)
    if (form.checkOut) params.set('checkOut', form.checkOut)
    if (form.adults) params.set('adults', form.adults)
    if (form.children) params.set('children', form.children)

    history.push(`/rooms?${params.toString()}`)
  }

  return (
    <section className="booking-section-wrapper" id="booking">
      {/* 1. Floating Dark Teal Booking Bar */}
      <div className="container">
        <div className="quick-booking-card">
          <span className="quick-booking-subtitle">Tìm kiếm phòng</span>
          <h2 className="quick-booking-title">CHÀO MỪNG ĐẾN VỚI ARECA RESORT</h2>

          <form className="quick-booking-form" onSubmit={handleSubmit}>
            {/* Field 1: Nhận phòng */}
            <div className="quick-field">
              <label className="quick-field-label">Nhận phòng</label>
              <div className="quick-input-wrap">
                <input
                  type="date"
                  className="quick-input-date"
                  value={form.checkIn}
                  onChange={(e) => setForm({ ...form, checkIn: e.target.value })}
                  placeholder="Chọn ngày"
                />
                <span className="quick-caret">▽</span>
              </div>
            </div>

            {/* Field 2: Trả phòng */}
            <div className="quick-field">
              <label className="quick-field-label">Trả phòng</label>
              <div className="quick-input-wrap">
                <input
                  type="date"
                  className="quick-input-date"
                  value={form.checkOut}
                  onChange={(e) => setForm({ ...form, checkOut: e.target.value })}
                  placeholder="Chọn ngày"
                />
                <span className="quick-caret">▽</span>
              </div>
            </div>

            {/* Field 3: Người lớn */}
            <div className="quick-field quick-field-number">
              <div className="quick-number-row">
                <label className="quick-field-label">Người lớn</label>
                <select
                  className="quick-select"
                  value={form.adults}
                  onChange={(e) => setForm({ ...form, adults: e.target.value })}
                >
                  {[1, 2, 3, 4, 5, 6].map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Field 4: Trẻ em */}
            <div className="quick-field quick-field-number">
              <div className="quick-number-row">
                <label className="quick-field-label">Trẻ em</label>
                <select
                  className="quick-select"
                  value={form.children}
                  onChange={(e) => setForm({ ...form, children: e.target.value })}
                >
                  {[0, 1, 2, 3, 4].map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Submit button */}
            <button type="submit" className="btn-quick-search">
              <span>Tìm kiếm</span>
              <span className="search-arrow">&rsaquo;</span>
            </button>
          </form>
        </div>
      </div>

      {/* 2. Six Amenity Cards on Beige Background */}
      <div className="booking-amenities-section">
        <div className="container">
          <div className="amenities-grid-6">
            {/* Card 1: Đưa đón */}
            <div className="amenity-card">
              <div className="amenity-icon">
                <svg width="46" height="46" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="8" y="20" width="28" height="18" rx="4"/>
                  <path d="M8 29h28"/>
                  <path d="M14 24h6"/>
                  <path d="M24 24h6"/>
                  <circle cx="15" cy="38" r="2.5"/>
                  <circle cx="29" cy="38" r="2.5"/>
                  <path d="M6 33h2"/>
                  <circle cx="34" cy="12" r="4.5"/>
                  <path d="M34 16.5v3.5"/>
                </svg>
              </div>
              <span className="amenity-label">Đưa đón</span>
            </div>

            {/* Card 2: SPA */}
            <div className="amenity-card">
              <div className="amenity-icon">
                <svg width="46" height="46" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M24 8c-4 6-7 12-4 18 2 3 5 4 8 4s6-1 8-4c3-6 0-12-4-18-2-3-5-5-8-5v5z"/>
                  <path d="M14 36c4-1 16-1 20 0"/>
                  <path d="M10 41c8-1 20-1 28 0"/>
                  <circle cx="24" cy="20" r="2"/>
                </svg>
              </div>
              <span className="amenity-label">SPA</span>
            </div>

            {/* Card 3: Wifi miễn phí */}
            <div className="amenity-card">
              <div className="amenity-icon">
                <svg width="46" height="46" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="8" y="28" width="32" height="12" rx="3"/>
                  <path d="M34 16v12"/>
                  <path d="M16 22a12 12 0 0 1 16 0"/>
                  <path d="M19 25a7 7 0 0 1 10 0"/>
                  <circle cx="14" cy="34" r="1.5" fill="currentColor"/>
                  <circle cx="20" cy="34" r="1.5" fill="currentColor"/>
                  <circle cx="26" cy="34" r="1.5" fill="currentColor"/>
                </svg>
              </div>
              <span className="amenity-label">Wifi miễn phí</span>
            </div>

            {/* Card 4: GYM */}
            <div className="amenity-card">
              <div className="amenity-icon">
                <svg width="46" height="46" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="28" cy="12" r="3.5"/>
                  <path d="M26 16l-3 8 5 4-2 7"/>
                  <path d="M23 24l-6-2"/>
                  <path d="M28 28l4 5 5-2"/>
                  <path d="M10 38l26-4"/>
                  <path d="M36 34l2 6"/>
                  <path d="M8 36l3 4"/>
                  <path d="M14 26l-3 12"/>
                  <path d="M11 26h6"/>
                </svg>
              </div>
              <span className="amenity-label">GYM</span>
            </div>

            {/* Card 5: Nhà hàng */}
            <div className="amenity-card">
              <div className="amenity-icon">
                <svg width="46" height="46" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M10 32h28"/>
                  <path d="M12 32c0-8 5.5-15 12-15s12 7 12 15"/>
                  <path d="M24 13v4"/>
                  <circle cx="24" cy="12" r="2"/>
                  <path d="M8 37h32c0 2-2 4-5 4H13c-3 0-5-2-5-4z"/>
                </svg>
              </div>
              <span className="amenity-label">Nhà hàng</span>
            </div>

            {/* Card 6: Bể bơi */}
            <div className="amenity-card">
              <div className="amenity-icon">
                <svg width="46" height="46" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M18 12v18M30 12v18"/>
                  <path d="M18 18h12M18 24h12"/>
                  <path d="M15 12a3 3 0 0 1 3-3c2 0 3 1.5 3 3"/>
                  <path d="M33 12a3 3 0 0 0-3-3c-2 0-3 1.5-3 3"/>
                  <path d="M6 34c4-2 8 2 12 0s8-2 12 0 8 2 12 0"/>
                  <path d="M6 39c4-2 8 2 12 0s8-2 12 0 8 2 12 0"/>
                </svg>
              </div>
              <span className="amenity-label">Bể bơi</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
