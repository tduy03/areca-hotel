import { useState, useMemo, useEffect } from 'react'
import { useHistory, Link } from 'react-router-dom'
import {
  FaUser,
  FaExpandArrowsAlt,
  FaAngleRight,
  FaThLarge,
  FaThList,
  FaChevronRight
} from 'react-icons/fa'
import { ROOMS_DATA } from '../data/roomsData'
import './RoomsPage.scss'

export default function RoomsPage() {
  const history = useHistory()

  // Filter Bar state
  const [checkIn, setCheckIn] = useState('')
  const [checkOut, setCheckOut] = useState('')
  const [adults, setAdults] = useState('all')
  const [children, setChildren] = useState('0')

  // Toolbar state
  const [sortBy, setSortBy] = useState('default')
  const [isListView, setIsListView] = useState(false)

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1)
  const pageSize = 9

  // Khởi tạo ngày mặc định
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
    const today = new Date()
    const tomorrow = new Date()
    tomorrow.setDate(today.getDate() + 1)
    const formatISO = (d) => d.toISOString().split('T')[0]
    setCheckIn(formatISO(today))
    setCheckOut(formatISO(tomorrow))
  }, [])

  // Xử lý lọc và sắp xếp
  const filteredRooms = useMemo(() => {
    let list = [...ROOMS_DATA]

    if (adults !== 'all') {
      const minAdults = Number(adults)
      list = list.filter((r) => r.adults >= minAdults)
    }

    if (sortBy === 'price-asc') {
      list.sort((a, b) => a.priceNumber - b.priceNumber)
    } else if (sortBy === 'price-desc') {
      list.sort((a, b) => b.priceNumber - a.priceNumber)
    } else if (sortBy === 'area-desc') {
      list.sort((a, b) => b.area - a.area)
    }

    return list
  }, [adults, sortBy])

  // Phân trang
  const totalPages = Math.ceil(filteredRooms.length / pageSize) || 1
  const displayedRooms = useMemo(() => {
    const start = (currentPage - 1) * pageSize
    return filteredRooms.slice(start, start + pageSize)
  }, [filteredRooms, currentPage])

  const handleFilterSubmit = (e) => {
    e.preventDefault()
    setCurrentPage(1)
  }

  return (
    <div className="rooms-page">
      {/* 1. HERO BANNER & BREADCRUMB */}
      <section
        className="rooms-hero-banner"
        style={{ backgroundImage: `url('/images/hero_bg.jpg')` }}
      >
        <div className="rooms-hero-banner__overlay"/>
        <div className="rooms-hero-banner__content">
          <h1 className="rooms-hero-banner__title">Phòng Nghỉ</h1>
          <nav className="rooms-hero-banner__breadcrumb">
            <Link to="/">Trang chủ</Link>
            <span className="dot">•</span>
            <span className="current">Phòng nghỉ</span>
          </nav>
        </div>
      </section>

      {/* 2. FLOATING BOOKING FILTER BAR */}
      <div className="rooms-filter-wrapper">
        <form className="rooms-filter-bar" onSubmit={handleFilterSubmit}>
          {/* Nhận phòng */}
          <div className="filter-col">
            <label className="filter-label">Nhận phòng</label>
            <div className="filter-input-wrap">
              <input
                type="date"
                value={checkIn}
                onChange={(e) => setCheckIn(e.target.value)}
              />
              <span className="caret-symbol">▾</span>
            </div>
          </div>

          {/* Trả phòng */}
          <div className="filter-col">
            <label className="filter-label">Trả phòng</label>
            <div className="filter-input-wrap">
              <input
                type="date"
                value={checkOut}
                onChange={(e) => setCheckOut(e.target.value)}
              />
              <span className="caret-symbol">▾</span>
            </div>
          </div>

          {/* Người lớn */}
          <div className="filter-col">
            <label className="filter-label">Người lớn</label>
            <div className="filter-input-wrap">
              <select
                value={adults}
                onChange={(e) => setAdults(e.target.value)}
              >
                <option value="all">Tất cả</option>
                <option value="1">1 Người lớn</option>
                <option value="2">2 Người lớn</option>
                <option value="3">3 Người lớn</option>
                <option value="4">4+ Người lớn</option>
              </select>
              <span className="caret-symbol">▾</span>
            </div>
          </div>

          {/* Trẻ em */}
          <div className="filter-col">
            <label className="filter-label">Trẻ em</label>
            <div className="filter-input-wrap">
              <select
                value={children}
                onChange={(e) => setChildren(e.target.value)}
              >
                <option value="0">0 Trẻ em</option>
                <option value="1">1 Trẻ em</option>
                <option value="2">2 Trẻ em</option>
                <option value="3">3+ Trẻ em</option>
              </select>
              <span className="caret-symbol">▾</span>
            </div>
          </div>

          {/* Submit */}
          <button type="submit" className="btn-filter-submit">
            <span>Tìm kiếm</span>
            <FaAngleRight/>
          </button>
        </form>
      </div>

      {/* 3. MAIN CONTENT SECTION */}
      <div className="rooms-main-section">
        {/* TOOLBAR */}
        <div className="rooms-toolbar">
          <div className="rooms-toolbar__count">
            <strong>{filteredRooms.length} phòng</strong> được tìm thấy
          </div>

          <div className="rooms-toolbar__actions">
            <div className="sort-wrap">
              <span className="sort-label">Sort by</span>
              <select
                className="sort-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="default">Mặc định</option>
                <option value="price-asc">Giá: Thấp đến Cao</option>
                <option value="price-desc">Giá: Cao đến Thấp</option>
                <option value="area-desc">Diện tích: Lớn nhất</option>
              </select>
            </div>

            <div className="view-toggle">
              <button
                type="button"
                className={!isListView ? 'active' : ''}
                title="Dạng lưới"
                onClick={() => setIsListView(false)}
              >
                <FaThLarge/>
              </button>
              <button
                type="button"
                className={isListView ? 'active' : ''}
                title="Dạng danh sách"
                onClick={() => setIsListView(true)}
              >
                <FaThList/>
              </button>
            </div>
          </div>
        </div>

        {/* ROOMS GRID */}
        <div className={`rooms-grid-list ${isListView ? 'is-list-view' : ''}`}>
          {displayedRooms.map((room, idx) => {
            const isGoldBtn = idx === 8 // Match highlighted Deluxe card button in screenshot
            return (
              <div key={room.id} className="room-card-item">
                <div
                  className="card-media"
                  onClick={() => history.push(`/rooms/${room.slug}`)}
                >
                  <img src={room.images[0]} alt={room.name}/>
                </div>

                <div className="card-body">
                  <h3
                    className="room-title"
                    onClick={() => history.push(`/rooms/${room.slug}`)}
                  >
                    {room.name}
                  </h3>

                  <div className="room-specs">
                    <span>
                      <FaUser/> Người lớn: {room.adults}
                    </span>
                    <span>
                      <FaExpandArrowsAlt/> Diện tích: {room.area} m²
                    </span>
                  </div>

                  <p className="room-summary">{room.desc}</p>

                  <div className="room-price-tag">
                    Từ <span className="price-val">{room.price}</span>{' '}
                    <span className="unit">/ đêm</span>
                  </div>

                  <button
                    type="button"
                    className={`btn-book-action ${isGoldBtn ? 'gold-variant' : ''}`}
                    onClick={() => history.push(`/rooms/${room.slug}`)}
                  >
                    Đặt ngay <FaAngleRight/>
                  </button>
                </div>
              </div>
            )
          })}
        </div>

        {/* 4. PAGINATION */}
        {totalPages > 1 && (
          <div className="rooms-pagination">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <button
                key={p}
                type="button"
                className={currentPage === p ? 'active' : ''}
                onClick={() => {
                  setCurrentPage(p)
                  window.scrollTo({ top: 320, behavior: 'smooth' })
                }}
              >
                {p}
              </button>
            ))}

            {currentPage < totalPages && (
              <button
                type="button"
                className="next-btn"
                title="Trang sau"
                onClick={() => {
                  setCurrentPage((prev) => prev + 1)
                  window.scrollTo({ top: 320, behavior: 'smooth' })
                }}
              >
                <FaChevronRight/>
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
