import { useEffect, useMemo, useState } from 'react'
import { useHistory } from 'react-router-dom'
import { FaUser, FaExpandArrowsAlt, FaAngleRight, FaCheckCircle } from 'react-icons/fa'
import { RoomTypeApi } from '../apis'
import { useCart } from '../context/CartContext'

/** Chỉ hiển thị tối đa 6 phòng ở trang chủ */
const DISPLAY_LIMIT = 6
const FALLBACK_IMAGE = '/images/room_superior.jpg'

const formatPrice = (value) => {
  if (value === null || value === undefined) return 'Liên hệ'
  return `${Number(value).toLocaleString('vi-VN')}₫`
}

export default function RoomsSection() {
  const history = useHistory()
  const { addItem } = useCart()

  const [rooms, setRooms] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [activeTab, setActiveTab] = useState('all')

  /**
   * Nút "Đặt ngay": giữ luồng cũ (mở trang chi tiết phòng)
   * đồng thời thêm phòng vào danh sách đã chọn (đã có thì cộng dồn số lượng)
   */
  const handleBookNow = (e: React.MouseEvent, room: any) => {
    e.stopPropagation()
    const slug = room.slug || (room.code || '').toLowerCase()
    const image = room.primaryImage || room.images?.[0]?.imageUrl || FALLBACK_IMAGE
    addItem({
      roomTypeId: room.id,
      slug,
      name: `Phòng ${room.name}`,
      image,
      priceNumber: room.minPrice || 570000,
      maxAdults: room.maxAdults || 2,
      area: room.area || 0,
      freeRooms: room.freeRooms || 0
    }, 1)
    history.push(`/rooms/${slug}`)
  }

  // Tải hạng phòng thật từ API public
  useEffect(() => {
    let active = true

    const load = async () => {
      setLoading(true)
      setError('')
      try {
        const res = await RoomTypeApi.getPublicList({
          pageNumber: 1,
          pageSize: 100,
          sortBy: 'price_asc'
        })
        if (!active) return
        setRooms(res?.data?.data?.items || [])
      } catch (err) {
        if (!active) return
        setRooms([])
        setError('Không thể tải danh sách phòng. Vui lòng thử lại.')
      } finally {
        if (active) setLoading(false)
      }
    }

    load()
    return () => {
      active = false
    }
  }, [])

  // Tab filter dựng động theo hạng phòng có trong dữ liệu
  const tabs = useMemo(() => {
    const map = new Map()
    rooms.forEach((room) => {
      const key = room.code || room.name
      if (key && !map.has(key)) map.set(key, room.name)
    })
    return [
      { key: 'all', label: 'Tất cả', count: rooms.length },
      ...Array.from(map.entries()).map(([key, label]) => ({
        key,
        label,
        count: rooms.filter((r) => (r.code || r.name) === key).length
      }))
    ]
  }, [rooms])

  // Filter theo tab hạng phòng + giới hạn 6 phòng
  const displayedRooms = useMemo(() => {
    const list = activeTab === 'all'
      ? rooms
      : rooms.filter((room) => (room.code || room.name) === activeTab)
    return list.slice(0, DISPLAY_LIMIT)
  }, [rooms, activeTab])

  return (
    <section className="rooms-section" id="rooms">
      <div className="container">
        <div className="section-header light">
          <span className="section-subtitle">Phòng nghỉ của chúng tôi</span>
          {/* <h2 className="section-title">Lựa Chọn Phòng Phù Hợp</h2> */}
        </div>

        {/* Filter theo hạng phòng */}
        <div className="rooms-tabs">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              className={`room-tab ${activeTab === tab.key ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.key)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Trạng thái tải / lỗi / rỗng */}
        {loading && <div className="rooms-status-home">Đang tải danh sách phòng...</div>}
        {!loading && error && <div className="rooms-status-home is-error">{error}</div>}
        {!loading && !error && displayedRooms.length === 0 && (
          <div className="rooms-status-home">Chưa có phòng nào cho hạng phòng này.</div>
        )}

        {/* Grid: tối đa 6 phòng */}
        {!loading && !error && displayedRooms.length > 0 && (
          <div className="rooms-grid">
            {displayedRooms.map((room) => {
              const slug = room.slug || (room.code || '').toLowerCase()
              const image = room.primaryImage || room.images?.[0]?.imageUrl || FALLBACK_IMAGE

              return (
                <div className="room-card" key={room.id}>
                  <div
                    className="room-image"
                    onClick={() => history.push(`/rooms/${slug}`)}
                  >
                    <div className="room-image-frame">
                      <img src={image} alt={room.name}/>
                    </div>
                    {/* Nhãn tên hạng phòng đè lên mép dưới ảnh */}
                    {/* <span className="room-image-badge">Phòng {room.name}</span> */}
                    {/* {room.freeRooms > 0 && (
                      <div className="room-available-badge">
                        <FaCheckCircle/> Còn {room.freeRooms} phòng
                      </div>
                    )}
                    <div className="room-overlay">
                      <button
                        type="button"
                        className="btn-book-now"
                        onClick={(e) => {
                          e.stopPropagation()
                          history.push(`/rooms/${slug}`)
                        }}
                      >
                        Khám phá phòng
                      </button>
                    </div>
                    )} */}
                  </div>
                  <div className="room-content">
                    <h3
                      className="room-name"
                      onClick={() => history.push(`/rooms/${slug}`)}
                    >
                      Phòng {room.name}
                    </h3>
                    {/* <div className="room-meta">
                      <span><FaUser/> Người lớn: {room.maxAdults ?? 0}</span>
                      <span><FaExpandArrowsAlt/> Diện tích: {room.area ?? '—'}m²</span>
                    </div> */}

                    <div className="room-specs-chips">
                      <div className="spec-chip" title="Số khách lưu trú">
                        <FaUser className="spec-icon"/>
                        <span>{room.maxAdults} Khách</span>
                      </div>
                      <div className="spec-chip" title="Diện tích phòng">
                        <FaExpandArrowsAlt className="spec-icon"/>
                        <span>{room.area} m²</span>
                      </div>
                      {/* <div className="spec-chip perk-chip" title="Ưu đãi bao gồm">
                    <FaCoffee className="spec-icon"/>
                    <span>Bữa sáng</span>
                  </div> */}
                    </div>
                    <p className="room-desc">{room.description}</p>
                    <div className="room-footer">
                      <div className="room-price">
                        <span className="price-from">Từ</span>
                        <span className="price-num">{formatPrice(room.minPrice)}</span>
                        <span className="price-unit">/ đêm</span>
                      </div>
                    </div>
                    <button
                      type="button"
                      className="btn-room"
                      onClick={(e) => handleBookNow(e, room)}
                    >
                      Đặt ngay <FaAngleRight/>
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {!loading && !error && rooms.length > DISPLAY_LIMIT && (
          <div className="rooms-cta">
            <button className="btn-primary" onClick={() => history.push('/rooms')}>
              Xem tất cả phòng <FaAngleRight/>
            </button>
          </div>
        )}
      </div>
    </section>
  )
}
