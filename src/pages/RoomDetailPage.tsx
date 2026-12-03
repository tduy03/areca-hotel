import { useState, useEffect, useMemo } from 'react'
import { useParams, useHistory, Link } from 'react-router-dom'
import {
  FaUser,
  FaExpandArrowsAlt,
  FaBed,
  FaBath,
  FaTree,
  FaChild,
  FaCheckCircle,
  FaExclamationCircle,
  FaTimes,
  FaChevronLeft,
  FaChevronRight,
  FaChevronDown,
  FaSearchPlus,
  FaAngleRight
} from 'react-icons/fa'
import { RoomTypeApi } from '../apis'
import { ROOMS_DATA } from '../data/roomsData'
import RoomVR360 from '../components/RoomVR360'
import RelatedRoomsCarousel from './RelatedRoomsCarousel'
import { useCart } from '../context/CartContext'
import { notify } from 'src/utils/notify.util'
import { ENotify } from 'src/constants/enum'
import './RoomDetailPage.scss'

const FALLBACK_IMAGES = [
  '/images/room_superior.jpg',
  '/images/room_interior_view.jpg',
  '/images/room_living_lounge.jpg',
  '/images/room_luxury.jpg',
  '/images/room_suite.jpg'
]

const BED_LABELS = {
  0: 'Liên hệ',
  1: '1 Giường đôi lớn',
  2: '2 Giường đơn / đôi'
}

const DEFAULT_POLICIES = [
  'Nhận phòng từ 14:00 - Trả phòng trước 12:00 trưa.',
  'Miễn phí hủy phòng trước 48 giờ so với thời điểm nhận phòng.',
  'Vui lòng mang theo CMND/CCCD hoặc Hộ chiếu gốc khi làm thủ tục nhận phòng.',
  'Không hút thuốc trong phòng; khu vực hút thuốc riêng biệt được bố trí tại khuôn viên.',
  'Trẻ em dưới 6 tuổi được miễn phí ngủ chung giường với bố mẹ.'
]

const normalizeKey = (value) =>
  (value || '').toString().toLowerCase().replace(/[^a-z0-9]/g, '')

/** Tìm dữ liệu trình bày tĩnh (policies, view...) theo code/name từ backend */
const findStaticByCode = (code, name) => {
  const matchKey = (value) => {
    const key = normalizeKey(value)
    if (!key) return null
    return (
      ROOMS_DATA.find(
        (r) => normalizeKey(r.slug) === key || normalizeKey(r.name) === key
      ) || null
    )
  }
  return matchKey(code) || matchKey(name)
}

const formatPriceNum = (value) => {
  if (value === null || value === undefined) return 'Liên hệ'
  return `${Number(value).toLocaleString('vi-VN')}₫`
}

const formatDateVN = (value) => {
  if (!value) return ''
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return ''
  return d.toLocaleDateString('vi-VN')
}

/** Map dữ liệu chi tiết từ backend về cấu trúc hiển thị của trang */
const mapDetailToView = (detail: any) => {
  const staticData: any = findStaticByCode(detail.code, detail.name) || {}

  const images =
    detail.images && detail.images.length
      ? detail.images.map((im) => im.imageUrl || im.thumbnailUrl).filter(Boolean)
      : detail.primaryImage
        ? [detail.primaryImage]
        : FALLBACK_IMAGES

  return {
    id: detail.id,
    slug: detail.slug || (detail.code || '').toLowerCase(),
    code: detail.code,
    name: staticData.name || `Phòng ${detail.name}`,
    priceNumber: detail.minPrice ?? null,
    price: formatPriceNum(detail.minPrice),
    area: detail.area ?? staticData.area ?? null,
    adults: detail.maxAdults ?? staticData.adults ?? 2,
    children: detail.maxChildren ?? staticData.children ?? 0,
    bed: detail.bedType || BED_LABELS[detail.beds ?? -1] || staticData.bed || 'Liên hệ',
    view: staticData.view || 'Hướng khuôn viên',
    desc: detail.description || staticData.desc || '',
    images,
    amenities: (detail.amenities || []).map((a) => ({
      id: a.id,
      label: a.name
    })),
    policies: staticData.policies || DEFAULT_POLICIES,
    freeRooms: detail.freeRooms ?? 0,
    roomCount: detail.roomCount ?? 0,
    vr360Url: detail.vr360Url || null,
    rates: (detail.prices || []).map((p) => ({
      day: p.name,
      price: `${formatPriceNum(p.price)} / đêm`,
      range: `${formatDateVN(p.startDate)} → ${formatDateVN(p.endDate)}`
    }))
  }
}

export default function RoomDetailPage() {
  const { id }: any = useParams()
  const history = useHistory()
  const { addItem, setDates } = useCart()

  // Dữ liệu chi tiết từ backend
  const [roomDetail, setRoomDetail] = useState(null)
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)

  // Phòng gợi ý khác (lấy từ backend)
  const [relatedRooms, setRelatedRooms] = useState<any[]>([])

  // Trạng thái form đặt phòng
  const [checkIn, setCheckIn] = useState('')
  const [checkOut, setCheckOut] = useState('')
  const [adults, setAdults] = useState(2)
  const [children, setChildren] = useState(1)
  const [insurance, setInsurance] = useState(false)
  const [airportShuttle, setAirportShuttle] = useState(false)

  // Trạng thái Accordion Bảng giá
  const [ratesOpen, setRatesOpen] = useState(false)

  // Trạng thái Lịch
  const [calMonth, setCalMonth] = useState(new Date().getMonth())
  const [calYear, setCalYear] = useState(new Date().getFullYear())

  // Trạng thái Lightbox xem ảnh
  const [lightboxOpen, setLightboxOpen] = useState(false)
  const [lightboxIndex, setLightboxIndex] = useState(0)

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

  // Tải chi tiết loại phòng từ backend theo slug (vd: /rooms/superior)
  useEffect(() => {
    if (!id) return

    let active = true
    const load = async () => {
      setLoading(true)
      setNotFound(false)
      try {
        const res = await RoomTypeApi.getPublicDetail(id)
        if (!active) return
        const detail = res?.data?.data
        if (detail) {
          setRoomDetail(detail)
          setAdults(detail.maxAdults || 2)
          setChildren(detail.maxChildren ?? 0)
        } else {
          setNotFound(true)
        }
      } catch (err) {
        if (!active) return
        setNotFound(true)
      } finally {
        if (active) setLoading(false)
      }
    }
    load()
    return () => {
      active = false
    }
  }, [id])

  // Tải danh sách phòng khác gợi ý từ backend
  useEffect(() => {
    RoomTypeApi.getPublicList({ pageNumber: 1, pageSize: 4 })
      .then((res) => {
        setRelatedRooms(res?.data?.data?.items || [])
      })
      .catch(() => {})
  }, [])

  const room = useMemo(() => (roomDetail ? mapDetailToView(roomDetail) : null), [roomDetail])

  const safeTotal = room ? room.images.length : 0
  const safeIndex = safeTotal > 0 ? Math.min(lightboxIndex, safeTotal - 1) : 0

  // Cuộn đầu trang khi chuyển phòng
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [id])

  // Đóng lightbox khi nhấn Escape
  useEffect(() => {
    const totalImages = room ? room.images.length : 0
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setLightboxOpen(false)
      if (e.key === 'ArrowLeft' && lightboxOpen) {
        setLightboxIndex((prev) => (prev > 0 ? prev - 1 : totalImages - 1))
      }
      if (e.key === 'ArrowRight' && lightboxOpen) {
        setLightboxIndex((prev) => (prev < totalImages - 1 ? prev + 1 : 0))
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [lightboxOpen, room])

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
        rateShort:
          room && room.priceNumber
            ? `${(room.priceNumber / 1000).toLocaleString('vi-VN')}k`
            : ''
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
  }, [calYear, calMonth, room])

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

  // Xử lý gửi đặt phòng -> thêm vào giỏ hàng và chuyển sang trang giỏ
  const handleBookingSubmit = (e) => {
    e.preventDefault()
    if (!room) return
    if (!checkIn || !checkOut) {
      notify({
        type: ENotify.WARNING,
        message: 'Vui lòng chọn ngày nhận phòng và trả phòng.'
      })
      return
    }
    if (!Number(room.freeRooms) || Number(room.freeRooms) <= 0) {
      notify({
        type: ENotify.WARNING,
        message: 'Loại phòng này đã hết phòng. Vui lòng chọn loại phòng khác hoặc liên hệ lễ tân.'
      })
      return
    }
    addItem({
      roomTypeId: String(room.id),
      slug: room.slug,
      name: room.name,
      image: room.images[0] || '/images/room_superior.jpg',
      priceNumber: room.priceNumber || 570000,
      maxAdults: room.adults,
      maxChildren: room.children,
      adults,
      children,
      area: room.area || 0,
      freeRooms: room.freeRooms || 0
    }, 1)
    setDates(checkIn, checkOut)
    history.push('/cart')
  }

  const monthNames = [
    'THÁNG 01', 'THÁNG 02', 'THÁNG 03', 'THÁNG 04', 'THÁNG 05', 'THÁNG 06',
    'THÁNG 07', 'THÁNG 08', 'THÁNG 09', 'THÁNG 10', 'THÁNG 11', 'THÁNG 12'
  ]

  // Trạng thái tải / không tìm thấy phòng
  if (loading) {
    return (
      <div className="room-detail-page">
        <div className="room-detail-loading">
          <div className="room-detail-loading__spinner"/>
          <p>Đang tải thông tin phòng...</p>
        </div>
      </div>
    )
  }

  if (notFound || !room) {
    return (
      <div className="room-detail-page">
        <div className="room-detail-notfound">
          <h2>Không tìm thấy phòng</h2>
          <p>Loại phòng bạn đang tìm không tồn tại hoặc đã ngừng phục vụ.</p>
          <Link to="/rooms" className="btn-book-action">
            <span>Xem danh sách phòng <FaAngleRight/></span>
          </Link>
        </div>
      </div>
    )
  }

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
            {roomDetail?.bathrooms
              ? (
                <span className="meta-pill">
                  <FaBath/> Phòng tắm: <b>{roomDetail.bathrooms}</b>
                </span>
                )
              : null}
            <span
              className={`meta-pill meta-pill--availability ${
                room.freeRooms > 0 ? 'is-available' : 'is-full'
              }`}
            >
              {room.freeRooms > 0 ? <FaCheckCircle/> : <FaExclamationCircle/>}
              {room.freeRooms > 0
                ? `Còn ${room.freeRooms} phòng trống`
                : 'Tạm hết phòng'}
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
            <img src={room.images[0] || '/images/room_placeholder.jpg'} alt={room.name}/>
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

            {/* Trải nghiệm VR 360° (ảnh/video/file cấu hình ở admin, xem bằng Pannellum) */}
            {room.vr360Url && (
              <section className="room-desc-section room-vr360-section">
                <h3 className="section-heading">Trải nghiệm 360°</h3>
                <RoomVR360 source={room.vr360Url} roomName={room.name}/>
              </section>
            )}

            {/* 4.2 Tiện nghi cao cấp */}
            <section className="room-amenities-section">
              <h3 className="section-heading">Tiện nghi cao cấp</h3>
              {room.amenities.length > 0
                ? (
                  <div className="amenities-grid">
                    {room.amenities.map((item) => (
                      <div key={item.id} className="amenity-item">
                        <span className="amenity-check">✓</span>
                        <span>{item.label}</span>
                      </div>
                    ))}
                  </div>
                  )
                : (
                  <p className="section-desc">Thông tin tiện nghi đang được cập nhật.</p>
                  )}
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
            {/* <section className="room-calendar-section">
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
            </section> */}

          </div>

          {/* CỘT PHẢI: STICKY BOOKING CARD */}
          <aside className="room-sticky-sidebar">
            <div className="booking-card">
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
                        {Array.from({ length: Math.max(1, room.adults) }, (_, i) => i + 1).map((n) => (
                          <option key={n} value={n}>
                            {n} Người lớn
                          </option>
                        ))}
                      </select>
                      <span className="booking-field__limit">
                        Tối đa {room.adults} người lớn
                      </span>
                    </div>
                    <div className="booking-field">
                      <label>Trẻ em</label>
                      <select
                        value={Math.min(children, Math.max(0, room.children))}
                        onChange={(e) => setChildren(Number(e.target.value))}
                      >
                        {Array.from({ length: Math.max(0, room.children) + 1 }, (_, i) => i).map((n) => (
                          <option key={n} value={n}>
                            {n} Trẻ em
                          </option>
                        ))}
                      </select>
                      <span className="booking-field__limit">
                        Tối đa {room.children} trẻ em
                      </span>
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
                  <button
                    type="submit"
                    className="btn-booking-submit"
                    disabled={!Number(room.freeRooms)}
                  >
                    {Number(room.freeRooms) > 0 ? 'ĐẶT NGAY' : 'HẾT PHÒNG'}
                  </button>

                  {room.freeRooms === 0 && (
                    <div className="booking-card__soldout-note">
                      <FaExclamationCircle/> Tạm hết phòng trong hôm nay, vui lòng chọn ngày khác
                      hoặc liên hệ lễ tân.
                    </div>
                  )}
                </form>
              </div>
            </div>

            {/* ACCORDION BẢNG GIÁ (dữ liệu giá theo mùa từ backend) */}
            {/* <div className="rates-accordion">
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
                  {room.rates.length > 0
                    ? room.rates.map((rate, idx) => (
                      <div key={idx} className="rate-row">
                        <span className="rate-day">
                          {rate.day}
                          {rate.range ? <span className="rate-range">{rate.range}</span> : null}
                        </span>
                        <span className="rate-price">{rate.price}</span>
                      </div>
                    ))
                    : (
                      <div className="rate-row rate-row--empty">
                        Giá phòng đang được cập nhật, vui lòng liên hệ để nhận báo giá.
                      </div>
                      )}
                </div>
              )}
            </div> */}
          </aside>
        </div>

        {/* 5. "PHÒNG KHÁC" (RELATED ROOMS) */}
        <section className="related-rooms-section">
          <div className="related-heading-wrap">
            <span className="related-eyebrow">ARECA RESORT · TRẢI NGHIỆM</span>
            <h2 className="related-title">PHÒNG NGHỈ KHÁC</h2>
            <div className="heading-bar"/>
          </div>

          <RelatedRoomsCarousel
            rooms={relatedRooms
              .filter((item) => item.id !== room.id)
              .slice(0, 8)
              .map((item) => {
                const itemSlug = item.slug || (item.code || '').toLowerCase()
                const itemImage =
                  item.primaryImage || item.images?.[0]?.imageUrl || FALLBACK_IMAGES[0]
                const itemPrice = formatPriceNum(item.minPrice)
                return {
                  id: item.id,
                  slug: itemSlug,
                  name: item.name,
                  image: itemImage,
                  price: itemPrice,
                  rawPrice: item.minPrice,
                  adults: item.maxAdults ?? 2,
                  area: item.area ?? 0,
                  freeRooms: item.freeRooms ?? 0,
                  desc: item.description || ''
                }
              })}
            onView={(slug) => history.push(`/rooms/${slug}`)}
          />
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
              setLightboxIndex((prev) => (prev > 0 ? prev - 1 : safeTotal - 1))
            }}
          >
            <FaChevronLeft/>
          </button>
          <button
            type="button"
            className="room-lightbox-modal__arrow next"
            onClick={(e) => {
              e.stopPropagation()
              setLightboxIndex((prev) => (prev < safeTotal - 1 ? prev + 1 : 0))
            }}
          >
            <FaChevronRight/>
          </button>
          <div
            className="room-lightbox-modal__content"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={room.images[safeIndex]}
              alt={`${room.name} ${safeIndex + 1}`}
            />
            <div className="lightbox-caption">
              {room.name} — Hình ảnh {safeIndex + 1} / {safeTotal}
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
                color: '#091a13',
                display: 'grid',
                placeItems: 'center',
                fontSize: 26,
                margin: '0 auto 18px',
                boxShadow: '0 6px 20px rgba(232, 167, 0, 0.4)'
              }}
            >
              <FaCheckCircle/>
            </div>

            <h3 style={{ fontSize: 24, fontWeight: 700, color: '#0f291e', marginBottom: 8 }}>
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
                Phòng: <strong style={{ color: '#0f291e' }}>{room.name}</strong>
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
                background: '#173D2D',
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
