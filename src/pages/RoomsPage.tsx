import { useState, useMemo, useEffect } from 'react'
import { useHistory, Link, useLocation } from 'react-router-dom'
import {
  FaUser,
  FaExpandArrowsAlt,
  FaAngleRight,
  FaThLarge,
  FaThList,
  FaChevronRight
} from 'react-icons/fa'
import { RoomTypeApi } from '../apis'
import './RoomsPage.scss'

const formatPrice = (value) => {
  if (value === null || value === undefined) return 'Liên hệ'
  return `${Number(value).toLocaleString('vi-VN')}₫`
}

const SORT_PARAM_MAP = {
  default: 'default',
  'price-asc': 'price_asc',
  'price-desc': 'price_desc',
  'area-desc': 'area_desc'
}

export default function RoomsPage() {
  const history = useHistory()
  const location = useLocation()

  // Filter Bar state (form draft)
  const [checkIn, setCheckIn] = useState('')
  const [checkOut, setCheckOut] = useState('')
  const [adults, setAdults] = useState('all')
  const [children, setChildren] = useState('0')
  const [filterError, setFilterError] = useState('')

  // Applied search (chỉ fetch khi bấm "Tìm kiếm")
  const [searchApplied, setSearchApplied] = useState(null)

  // Toolbar state
  const [sortBy, setSortBy] = useState('default')
  const [isListView, setIsListView] = useState(false)

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [totalCount, setTotalCount] = useState(0)
  const pageSize = 9

  // Data state
  const [rooms, setRooms] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Khởi tạo ngày mặc định + áp dụng tham số tìm kiếm từ trang chủ (?checkIn=&checkOut=&adults=&children=)
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
    const today = new Date()
    const tomorrow = new Date()
    tomorrow.setDate(today.getDate() + 1)
    const formatISO = (d) => d.toISOString().split('T')[0]

    const params = new URLSearchParams(location.search || '')
    const qCheckIn = params.get('checkIn') || ''
    const qCheckOut = params.get('checkOut') || ''
    const qAdults = params.get('adults') || 'all'
    const qChildren = params.get('children') || '0'

    setCheckIn(qCheckIn || formatISO(today))
    setCheckOut(qCheckOut || formatISO(tomorrow))
    setAdults(qAdults)
    setChildren(qChildren)

    if (qCheckIn && qCheckOut && qCheckIn < qCheckOut) {
      // Đến từ form "Tìm kiếm phòng" ở trang chủ → tìm ngay
      setSearchApplied({
        checkIn: qCheckIn,
        checkOut: qCheckOut,
        adults: qAdults,
        children: qChildren
      })
    } else {
      setSearchApplied({ checkIn: '', checkOut: '', adults: 'all', children: '0' })
    }
  }, [location.search])

  // Tải dữ liệu loại phòng từ API (theo bộ tìm kiếm đã áp dụng)
  useEffect(() => {
    if (!searchApplied) return

    let active = true

    const load = async () => {
      setLoading(true)
      setError('')
      try {
        const params: any = {
          pageNumber: currentPage,
          pageSize,
          sortBy: SORT_PARAM_MAP[sortBy] || 'default'
        }
        if (searchApplied.checkIn && searchApplied.checkOut) {
          params.fromDate = searchApplied.checkIn
          params.toDate = searchApplied.checkOut
        }
        if (searchApplied.adults !== 'all') {
          params.adults = Number(searchApplied.adults)
        }
        if (Number(searchApplied.children) > 0) {
          params.children = Number(searchApplied.children)
        }

        const response = await RoomTypeApi.getPublicList(params)
        if (!active) return

        const paged = response?.data?.data
        setRooms(paged?.items || [])
        setTotalCount(paged?.totalCount || 0)
        setTotalPages(paged?.totalPages || 1)
      } catch (err) {
        if (!active) return
        setRooms([])
        setTotalCount(0)
        setTotalPages(1)
        setError('Không thể tải danh sách phòng. Vui lòng thử lại.')
      } finally {
        if (active) setLoading(false)
      }
    }

    load()
    return () => {
      active = false
    }
  }, [searchApplied, sortBy, currentPage])

  const displayedRooms = useMemo(
    () =>
      rooms.map((room) => ({
        id: room.id,
        // Slug dùng trực tiếp từ backend (vd: "superior" → /rooms/superior)
        slug: room.slug || (room.code || '').toLowerCase(),
        name: room.name,
        adults: room.maxAdults ?? 0,
        area: room.area ?? 0,
        desc: room.description || '',
        price: formatPrice(room.minPrice),
        freeRooms: room.freeRooms ?? 0,
        image: room.primaryImage || room.images?.[0]?.imageUrl || ''
      })),
    [rooms]
  )

  const handleFilterSubmit = (e) => {
    e.preventDefault()

    if (!checkIn || !checkOut) {
      setFilterError('Vui lòng chọn ngày nhận phòng và trả phòng.')
      return
    }
    if (checkIn >= checkOut) {
      setFilterError('Ngày trả phòng phải sau ngày nhận phòng.')
      return
    }

    setFilterError('')
    setSearchApplied({ checkIn, checkOut, adults, children })
    setCurrentPage(1)
  }

  let roomsContent

  if (error) {
    roomsContent = <div className="rooms-status rooms-status--error">{error}</div>
  } else if (loading) {
    roomsContent = (
      <div className="rooms-status rooms-status--loading">Đang tải danh sách phòng...</div>
    )
  } else if (displayedRooms.length === 0) {
    roomsContent = <div className="rooms-status">Không tìm thấy phòng phù hợp.</div>
  } else {
    roomsContent = (
      <div className={`rooms-grid-list ${isListView ? 'is-list-view' : ''}`}>
        {displayedRooms.map((room, idx) => {
          const isGoldBtn = idx === 8 // Match highlighted Deluxe card button in screenshot
          return (
            <div key={room.id} className="room-card-item">
              <div
                className="card-media"
                onClick={() => history.push(`/rooms/${room.slug}`)}
              >
                <img src={room.image} alt={room.name}/>
              </div>

              <div className="card-body">
                <h3
                  className="room-title"
                  onClick={() => history.push(`/rooms/${room.slug}`)}
                >
                  Phòng {room.name}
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

                {searchApplied && searchApplied.checkIn && searchApplied.checkOut && (
                  <div className="room-availability">
                    Còn <strong>{room.freeRooms}</strong> phòng trống trong khoảng thời gian đã chọn
                  </div>
                )}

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
    )
  }

  return (
    <div className="rooms-page">
      {/* 1. HERO BANNER & BREADCRUMB */}
      <section
        className="rooms-hero-banner"
        style={{ backgroundImage: 'url(/images/hero_bg.jpg)' }}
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
        {filterError && <div className="rooms-filter-error">{filterError}</div>}
      </div>

      {/* 3. MAIN CONTENT SECTION */}
      <div className="rooms-main-section">
        {/* TOOLBAR */}
        <div className="rooms-toolbar">
          <div className="rooms-toolbar__count">
            <strong>{totalCount} phòng</strong> được tìm thấy
          </div>

          <div className="rooms-toolbar__actions">
            <div className="sort-wrap">
              <span className="sort-label">Sort by</span>
              <select
                className="sort-select"
                value={sortBy}
                onChange={(e) => {
                  setSortBy(e.target.value)
                  setCurrentPage(1)
                }}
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
        {roomsContent}

        {/* 4. PAGINATION */}
        {!loading && !error && totalPages > 1 && (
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
