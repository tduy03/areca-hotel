import React, { useRef, useState } from 'react'
import { useHistory } from 'react-router-dom'
import { Swiper, SwiperSlide } from 'swiper/react'
import { Navigation, Autoplay } from 'swiper/modules'
import {
  FaUser,
  FaExpandArrowsAlt,
  FaAngleRight,
  FaStar,
  FaChevronLeft,
  FaChevronRight
} from 'react-icons/fa'
import { useCart } from '../context/CartContext'
import { notify } from 'src/utils/notify.util'
import { ENotify } from 'src/constants/enum'

import 'swiper/css'
import 'swiper/css/navigation'

export interface RelatedRoomItem {
  id: string | number
  slug?: string
  name: string
  image?: string
  price?: string
  rawPrice?: number
  adults?: number
  area?: number
  freeRooms?: number
  desc?: string
  card?: React.ReactNode
}

interface RelatedRoomsCarouselProps {
  rooms?: RelatedRoomItem[]
  items?: any[]
  onView?: (slug: string) => void
}

export default function RelatedRoomsCarousel({ rooms, items, onView }: RelatedRoomsCarouselProps) {
  const history = useHistory()
  const { addItem } = useCart()
  const swiperRef = useRef<any>(null)
  const [activeIndex, setActiveIndex] = useState(1)

  // Chuẩn hóa danh sách dữ liệu đầu vào (hỗ trợ cả rooms và items)
  const roomList: RelatedRoomItem[] = (rooms || items || []).map((item) => {
    if (item.card && !item.slug) {
      return item
    }
    return {
      id: item.id,
      slug: item.slug || String(item.id),
      name: item.name,
      image: item.image || item.primaryImage || '/images/room_superior.jpg',
      price: item.price || 'Liên hệ',
      rawPrice: item.rawPrice || item.minPrice || 570000,
      adults: item.adults ?? item.maxAdults ?? 2,
      area: item.area || 0,
      freeRooms: item.freeRooms || 0,
      desc: item.desc || item.description || '',
      card: item.card
    }
  })

  if (!roomList || roomList.length === 0) return null

  const handlePrev = () => {
    if (swiperRef.current) {
      swiperRef.current.slidePrev()
    }
  }

  const handleNext = () => {
    if (swiperRef.current) {
      swiperRef.current.slideNext()
    }
  }

  /**
   * Nút "Đặt ngay": thêm phòng vào danh sách đã chọn
   * rồi mở luồng cũ - sang trang chi tiết phòng
   */
  const handleBookNow = (e: React.MouseEvent, r: RelatedRoomItem) => {
    e.stopPropagation()
    const targetSlug = r.slug || String(r.id)
    if (!Number(r.freeRooms) || Number(r.freeRooms) <= 0) {
      notify({
        type: ENotify.WARNING,
        message: `Loại phòng ${r.name} đã hết phòng. Vui lòng chọn loại phòng khác.`
      })
      return
    }
    addItem({
      roomTypeId: String(r.id),
      slug: targetSlug,
      name: r.name.startsWith('Phòng') ? r.name : `Phòng ${r.name}`,
      image: r.image || '/images/room_superior.jpg',
      priceNumber: r.rawPrice || 570000,
      maxAdults: r.adults || 2,
      area: r.area || 0,
      freeRooms: r.freeRooms || 0
    }, 1)
    if (onView) onView(targetSlug)
    else history.push(`/rooms/${targetSlug}`)
  }

  return (
    <div className="related-carousel-container">
      {/* Swiper Track */}
      <div className="related-swiper-wrap">
        <Swiper
          modules={[Navigation, Autoplay]}
          onSwiper={(swiper) => {
            swiperRef.current = swiper
          }}
          loop={roomList.length > 3}
          speed={650}
          autoplay={{
            delay: 4500,
            disableOnInteraction: false,
            pauseOnMouseEnter: true
          }}
          onSlideChange={(swiper) => {
            setActiveIndex((swiper.realIndex ?? swiper.activeIndex) + 1)
          }}
          slidesPerView={1.15}
          spaceBetween={16}
          breakpoints={{
            540: {
              slidesPerView: 1.8,
              spaceBetween: 18
            },
            768: {
              slidesPerView: 2.3,
              spaceBetween: 22
            },
            1024: {
              slidesPerView: 3,
              spaceBetween: 26
            }
          }}
          className="related-swiper"
        >
          {roomList.map((roomItem) => {
            const targetSlug = roomItem.slug || String(roomItem.id)

            // Nếu người dùng đã có card tùy biến riêng
            if (roomItem.card && !roomItem.slug) {
              return (
                <SwiperSlide key={roomItem.id} className="related-slide">
                  {roomItem.card}
                </SwiperSlide>
              )
            }

            return (
              <SwiperSlide key={roomItem.id} className="related-slide">
                <div className="related-unified-card">
                  {/* Media */}
                  <div
                    className="related-media"
                    onClick={() => {
                      if (onView) onView(targetSlug)
                      else history.push(`/rooms/${targetSlug}`)
                    }}
                  >
                    <img
                      src={roomItem.image}
                      alt={roomItem.name}
                      loading="lazy"
                    />
                    <div className="related-media__badges">
                      <span className="badge-luxury">
                        <FaStar className="star-icon"/> Areca Luxury
                      </span>
                      {roomItem.freeRooms && roomItem.freeRooms > 0
                        ? (
                          <span className="badge-available">
                            <span className="pulse-dot"/> Còn phòng
                          </span>
                          )
                        : null}
                    </div>
                  </div>

                  {/* Body */}
                  <div className="related-body">
                    <span className="related-eyebrow-tag">Nghỉ Dưỡng Cao Cấp</span>
                    <h3
                      className="related-room-name"
                      onClick={() => {
                        if (onView) onView(targetSlug)
                        else history.push(`/rooms/${targetSlug}`)
                      }}
                    >
                      {roomItem.name.startsWith('Phòng') ? roomItem.name : `Phòng ${roomItem.name}`}
                    </h3>

                    {/* Spec Chips */}
                    <div className="related-specs-chips">
                      <div className="spec-chip">
                        <FaUser className="spec-icon"/>
                        <span>{roomItem.adults} Khách</span>
                      </div>
                      <div className="spec-chip">
                        <FaExpandArrowsAlt className="spec-icon"/>
                        <span>{roomItem.area} m²</span>
                      </div>
                    </div>

                    <p className="related-room-desc">{roomItem.desc}</p>

                    {/* Price */}
                    <div className="related-price-box">
                      <span className="price-prefix">Giá từ</span>
                      <div className="price-val-wrap">
                        <span className="price-num">{roomItem.price}</span>
                        <span className="price-unit">/ đêm</span>
                      </div>
                    </div>

                    {/* Action: Đặt ngay (thêm vào danh sách + mở trang chi tiết) */}
                    <div className="related-actions-row">
                      <button
                        type="button"
                        className="btn-related-cart"
                        onClick={(e) => handleBookNow(e, roomItem)}
                        disabled={!Number(roomItem.freeRooms)}
                      >
                        <span>{Number(roomItem.freeRooms) > 0 ? 'Đặt ngay' : 'Hết phòng'}</span>
                        {Number(roomItem.freeRooms) > 0 ? <FaAngleRight className="arrow-icon"/> : null}
                      </button>
                    </div>
                  </div>
                </div>
              </SwiperSlide>
            )
          })}
        </Swiper>
      </div>

      {/* Minimalist Bottom Controls matching GallerySection & TestimonialsSection */}
      {roomList.length > 1 && (
        <div className="related-carousel-controls">
          <button
            type="button"
            className="related-nav-btn prev"
            onClick={handlePrev}
            aria-label="Phòng trước"
          >
            <FaChevronLeft/>
          </button>

          <div className="related-counter">
            <span className="related-counter-current">{activeIndex}</span>
            <span className="related-counter-divider">/</span>
            <span className="related-counter-total">{roomList.length}</span>
          </div>

          <button
            type="button"
            className="related-nav-btn next"
            onClick={handleNext}
            aria-label="Phòng tiếp theo"
          >
            <FaChevronRight/>
          </button>
        </div>
      )}
    </div>
  )
}
