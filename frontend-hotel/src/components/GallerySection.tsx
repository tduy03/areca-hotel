import { useState, useRef } from 'react'
import { Swiper, SwiperSlide } from 'swiper/react'
import { Navigation, Autoplay } from 'swiper/modules'
import { FaExpandAlt, FaTimes, FaChevronLeft, FaChevronRight } from 'react-icons/fa'

import 'swiper/css'
import 'swiper/css/navigation'

const GALLERY_ITEMS = [
  {
    id: 1,
    src: '/images/services/service_teahouse.jpg',
    alt: 'Không Gian Trà Đạo',
    title: 'Không Gian Trà Đạo',
    category: 'Nội Thất & Phong Cách'
  },
  {
    id: 2,
    src: '/images/gallery/gallery_bath_mirror.jpg',
    alt: 'Phòng Tắm View Thiên Nhiên',
    title: 'Phòng Tắm Gần Gũi Thiên Nhiên',
    category: 'Không Gian Thư Giãn'
  },
  {
    id: 3,
    src: '/images/gallery/gallery_balcony_villa.jpg',
    alt: 'Kiến Trúc Biệt Thự Ban Công',
    title: 'Kiến Trúc Biệt Thự & Cây Xanh',
    category: 'Kiến Trúc Resort'
  },
  {
    id: 4,
    src: '/images/gallery/gallery_room_gazebo.jpg',
    alt: 'Phòng Nghỉ Hướng Vọng Cảnh',
    title: 'Phòng Nghỉ Hướng Vọng Cảnh',
    category: 'Phòng Nghỉ Dưỡng'
  },
  {
    id: 5,
    src: '/images/about/about_cuoc_song.jpg',
    alt: 'Lối Đi Sinh Thái Ven Suối',
    title: 'Lối Đi Sinh Thái Ven Suối',
    category: 'Cảnh Quan Sinh Thái'
  },
  {
    id: 6,
    src: '/images/hotel_pool.jpg',
    alt: 'Hồ Bơi Vô Cực Giữa Núi Rừng',
    title: 'Hồ Bơi Vô Cực Giữa Núi Rừng',
    category: 'Tiện Ích Ngoài Trời'
  },
  {
    id: 7,
    src: '/images/about/about_tinh_chan_that.jpg',
    alt: 'Mái Ngói Cổ & Vườn Cọ',
    title: 'Nét Kiến Trúc Cổ Truyền',
    category: 'Kiến Trúc Bản Địa'
  },
  {
    id: 8,
    src: '/images/about/about_ban_sac.jpg',
    alt: 'Nghi Thức Thưởng Trà',
    title: 'Nghi Thức Thưởng Trà',
    category: 'Văn Hóa Bản Sắc'
  },
  {
    id: 9,
    src: '/images/about/about_thien_nhien.jpg',
    alt: 'Tuyệt Tác Non Nước Ninh Bình',
    title: 'Tuyệt Tác Non Nước Ninh Bình',
    category: 'Thiên Nhiên Kỳ Vĩ'
  },
  {
    id: 10,
    src: '/images/room_luxury.jpg',
    alt: 'Phòng Nghỉ Dưỡng Sang Trọng',
    title: 'Phòng Nghỉ Dưỡng Sang Trọng',
    category: 'Hạng Phòng Cao Cấp'
  }
]

export default function GallerySection() {
  const [activeIndex, setActiveIndex] = useState(3)
  const [lightboxIndex, setLightboxIndex] = useState(null)
  const swiperRef = useRef(null)

  const activeLightboxItem = lightboxIndex !== null ? GALLERY_ITEMS[lightboxIndex] : null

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

  const handleLightboxPrev = (e) => {
    e.stopPropagation()
    setLightboxIndex((prev) => (prev > 0 ? prev - 1 : GALLERY_ITEMS.length - 1))
  }

  const handleLightboxNext = (e) => {
    e.stopPropagation()
    setLightboxIndex((prev) => (prev < GALLERY_ITEMS.length - 1 ? prev + 1 : 0))
  }

  return (
    <section className="gallery-section" id="gallery">
      {/* Header matching reference mockup */}
      <div className="gallery-header-wrapper">
        <span className="gallery-eyebrow">ARECA RESORT · HOA LƯ</span>
        <h2 className="gallery-title">THƯ VIỆN ẢNH</h2>
      </div>

      {/* Full-width Carousel Area */}
      <div className="gallery-carousel-wrap">
        <Swiper
          modules={[Navigation, Autoplay]}
          onSwiper={(swiper) => {
            swiperRef.current = swiper
          }}
          initialSlide={2}
          centeredSlides
          loop
          speed={700}
          autoplay={{
            delay: 4000,
            disableOnInteraction: false,
            pauseOnMouseEnter: true
          }}
          onSlideChange={(swiper) => {
            setActiveIndex(swiper.realIndex + 1)
          }}
          slidesPerView={1.35}
          spaceBetween={16}
          breakpoints={{
            540: {
              slidesPerView: 2.2,
              spaceBetween: 18
            },
            768: {
              slidesPerView: 3.2,
              spaceBetween: 20
            },
            1024: {
              slidesPerView: 4.2,
              spaceBetween: 22
            },
            1280: {
              slidesPerView: 5,
              spaceBetween: 24
            }
          }}
          className="gallery-swiper"
        >
          {GALLERY_ITEMS.map((item, idx) => (
            <SwiperSlide key={item.id} className="gallery-slide">
              <div
                className="gallery-card"
                onClick={() => setLightboxIndex(idx)}
                role="button"
                tabIndex={0}
                aria-label={`Xem ảnh ${item.title}`}
              >
                <img
                  src={item.src}
                  alt={item.alt}
                  className="gallery-card-img"
                  loading="lazy"
                />
                <div className="gallery-card-overlay">
                  <div className="gallery-card-info">
                    <span className="gallery-card-cat">{item.category}</span>
                    <h3 className="gallery-card-name">{item.title}</h3>
                  </div>
                  <span className="gallery-card-zoom-icon">
                    <FaExpandAlt/>
                  </span>
                </div>
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
      </div>

      {/* Minimalist Bottom Counter & Navigation Arrows */}
      <div className="gallery-carousel-controls">
        <button
          type="button"
          className="gallery-nav-btn prev"
          onClick={handlePrev}
          aria-label="Ảnh trước"
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline points="15 18 9 12 15 6"/>
          </svg>
        </button>

        <div className="gallery-counter">
          <span className="gallery-counter-current">{activeIndex}</span>
          <span className="gallery-counter-divider">/</span>
          <span className="gallery-counter-total">{GALLERY_ITEMS.length}</span>
        </div>

        <button
          type="button"
          className="gallery-nav-btn next"
          onClick={handleNext}
          aria-label="Ảnh tiếp theo"
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline points="9 18 15 12 9 6"/>
          </svg>
        </button>
      </div>

      {/* Full-Screen Lightbox Modal */}
      {activeLightboxItem && (
        <div
          className="gallery-lightbox"
          onClick={() => setLightboxIndex(null)}
          role="dialog"
          aria-modal="true"
        >
          <button
            type="button"
            className="gallery-lightbox-close"
            onClick={() => setLightboxIndex(null)}
            aria-label="Đóng thư viện ảnh"
          >
            <FaTimes/>
          </button>

          <button
            type="button"
            className="gallery-lightbox-arrow prev"
            onClick={handleLightboxPrev}
            aria-label="Ảnh trước"
          >
            <FaChevronLeft/>
          </button>

          <div
            className="gallery-lightbox-content"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={activeLightboxItem.src}
              alt={activeLightboxItem.alt}
              className="gallery-lightbox-img"
            />
            <div className="gallery-lightbox-caption">
              <span className="gallery-lightbox-cat">
                {activeLightboxItem.category}
              </span>
              <h4 className="gallery-lightbox-title">
                {activeLightboxItem.title}
              </h4>
              <span className="gallery-lightbox-idx">
                {(lightboxIndex ?? 0) + 1} / {GALLERY_ITEMS.length}
              </span>
            </div>
          </div>

          <button
            type="button"
            className="gallery-lightbox-arrow next"
            onClick={handleLightboxNext}
            aria-label="Ảnh tiếp theo"
          >
            <FaChevronRight/>
          </button>
        </div>
      )}
    </section>
  )
}
