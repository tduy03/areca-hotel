import { useState } from 'react'
import { useHistory } from 'react-router-dom'
import { FaUser, FaExpandArrowsAlt, FaAngleRight } from 'react-icons/fa'

const rooms = [
  {
    id: 1,
    category: 'superior',
    image: '/images/room_superior.jpg',
    badge: 'Superior',
    name: 'Phòng Superior',
    adults: 4,
    area: 60,
    desc: 'Phòng nghỉ rộng rãi với view thành phố tuyệt đẹp, trang bị đầy đủ tiện nghi cao cấp.',
    price: '570.000₫'
  },
  {
    id: 2,
    category: 'deluxe',
    image: '/images/room_luxury.jpg',
    badge: 'Deluxe',
    name: 'Phòng Deluxe',
    adults: 2,
    area: 40,
    desc: 'Không gian sang trọng với phong cách thiết kế hiện đại, tầm nhìn panoramic ra sông Sài Gòn.',
    price: '650.000₫'
  },
  {
    id: 3,
    category: 'suite',
    image: '/images/room_suite.jpg',
    badge: 'Suite',
    name: 'Phòng President Suite',
    adults: 3,
    area: 50,
    desc: 'Suite hạng sang với phòng khách riêng, tầm nhìn tuyệt đẹp và dịch vụ butler cá nhân 24/7.',
    price: '590.000₫'
  },
  {
    id: 4,
    category: 'superior',
    image: '/images/room_superior.jpg',
    badge: 'Superior',
    name: 'Phòng Standard',
    adults: 2,
    area: 40,
    desc: 'Phòng tiêu chuẩn hiện đại với đầy đủ tiện nghi, phù hợp cho cặp đôi hoặc du lịch công tác.',
    price: '490.000₫'
  },
  {
    id: 5,
    category: 'luxury',
    image: '/images/room_suite.jpg',
    badge: 'Luxury',
    name: 'Phòng Luxury',
    adults: 3,
    area: 50,
    desc: 'Phòng luxury cao cấp với thiết kế tinh tế, view toàn cảnh và dịch vụ đặc biệt dành riêng.',
    price: '690.000₫'
  },
  {
    id: 6,
    category: 'deluxe',
    image: '/images/room_luxury.jpg',
    badge: 'Deluxe',
    name: 'Phòng Premium River Deluxe',
    adults: 2,
    area: 40,
    desc: 'Căn phòng premium với tầm nhìn trực tiếp ra sông, nội thất sang trọng và không gian rộng rãi.',
    price: '880.000₫'
  }
]

const TABS = ['all', 'superior', 'deluxe', 'suite', 'luxury']
const TAB_LABELS = { all: 'Tất cả', superior: 'Superior', deluxe: 'Deluxe', suite: 'Suite', luxury: 'Luxury' }

export default function RoomsSection() {
  const history = useHistory()
  const [activeTab, setActiveTab] = useState('all')

  const filtered = activeTab === 'all' ? rooms : rooms.filter(r => r.category === activeTab)

  return (
    <section className="rooms-section" id="rooms">
      <div className="container">
        <div className="section-header light">
          <span className="section-subtitle">Phòng nghỉ của chúng tôi</span>
          <h2 className="section-title">Lựa Chọn Phòng Phù Hợp</h2>
        </div>

        {/* Tabs */}
        <div className="rooms-tabs">
          {TABS.map(tab => (
            <button
              key={tab}
              className={`room-tab ${activeTab === tab ? 'active' : ''}`}
              onClick={() => setActiveTab(tab)}
            >
              {TAB_LABELS[tab]}
            </button>
          ))}
        </div>

        {/* Grid */}
        <div className="rooms-grid">
          {filtered.map(room => (
            <div className="room-card" key={room.id}>
              <div className="room-image" onClick={() => history.push(`/rooms/${room.category}`)} style={{ cursor: 'pointer' }}>
                <img src={room.image} alt={room.name}/>
                <div className="room-badge">{room.badge}</div>
                <div className="room-overlay">
                  <button
                    type="button"
                    className="btn-book-now"
                    onClick={(e) => {
                      e.stopPropagation()
                      history.push(`/rooms/${room.category}`)
                    }}
                  >
                    Đặt ngay
                  </button>
                </div>
              </div>
              <div className="room-content">
                <h3
                  className="room-name"
                  onClick={() => history.push(`/rooms/${room.category}`)}
                  style={{ cursor: 'pointer' }}
                >
                  {room.name}
                </h3>
                <div className="room-meta">
                  <span><FaUser/> Người lớn: {room.adults}</span>
                  <span><FaExpandArrowsAlt/> Diện tích: {room.area}m²</span>
                </div>
                <p className="room-desc">{room.desc}</p>
                <div className="room-footer">
                  <div className="room-price">
                    <span className="price-from">Từ</span>
                    <span className="price-num">{room.price}</span>
                    <span className="price-unit">/ đêm</span>
                  </div>
                  <button
                    type="button"
                    className="btn-room"
                    onClick={() => history.push(`/rooms/${room.category}`)}
                  >
                    Đặt ngay <FaAngleRight/>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* <div className="rooms-cta">
          <button className="btn-primary" onClick={() => scrollTo('#booking')}>
            Đặt phòng ngay <FaAngleRight />
          </button>
        </div> */}
      </div>
    </section>
  )
}
