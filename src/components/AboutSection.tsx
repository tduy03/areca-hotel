import { useState, useRef, useEffect } from 'react'
import axios from 'axios'
import { Swiper, SwiperSlide } from 'swiper/react'
import { Navigation, Autoplay } from 'swiper/modules'

import 'swiper/css'
import 'swiper/css/navigation'

const CORE_VALUES = [
  {
    id: 'cuoc-song',
    title: 'CUỘC SỐNG',
    subtitle: 'Hòa mình vào nhịp sống bình dị, an yên giữa thiên nhiên',
    image: '/images/about/about_cuoc_song.jpg'
  },
  {
    id: 'tinh-chan-that',
    title: 'TÍNH CHÂN THẬT',
    subtitle: 'Nét đẹp kiến trúc cổ truyền và sự chân thành từ tâm',
    image: '/images/about/about_tinh_chan_that.jpg'
  },
  {
    id: 'thien-nhien',
    title: 'THIÊN NHIÊN',
    subtitle: 'Tuyệt tác non nước Tràng An, non xanh nước biếc',
    image: '/images/about/about_thien_nhien.jpg'
  },
  {
    id: 'ban-sac',
    title: 'BẢN SẮC',
    subtitle: 'Gìn giữ tinh hoa văn hóa truyền thống & ẩm thực địa phương',
    image: '/images/about/about_ban_sac.jpg'
  },
  {
    id: 'tam-an',
    title: 'TÂM AN',
    subtitle: 'Khoảng lặng thư thái, tái tạo năng lượng thể chất và tâm hồn',
    image: '/images/about/about_tam_an.jpg'
  }
]

export default function AboutSection() {
  const [content, setContent] = useState<any>({})
  useEffect(() => {
    axios
      .get('/api/public/site-contents/home')
      .then((response) => setContent(JSON.parse(response.data?.data || '{}')))
      .catch(() => {})
  }, [])

  const about = content.about || {}
  const values = about.values?.length ? about.values : CORE_VALUES

  const [activeIndex, setActiveIndex] = useState(3)
  const swiperRef = useRef(null)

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

  return (
    <section className="about-section" id="about">
      {/* Section Header */}
      <div className="container">
        <div className="about-header text-center">
          <span className="about-eyebrow">{about.eyebrow || 'GIÁ TRỊ CỦA CHÚNG TÔI'}</span>
          <h2 className="about-title">
            {about.title || (
              <>
                NỀN TẢNG GIÁ TRỊ VỮNG CHẮC<br/>
                TỪ THIÊN NHIÊN, BẢN SẮC, CON NGƯỜI
              </>
            )}
          </h2>
          <p className="about-desc">
            {about.description ||
              'Areca Resort không chỉ cung cấp dịch vụ lưu trú mà còn tôn vinh đời sống văn hoá địa phương. Nơi đây, bạn được sống trọn vẹn với thiên nhiên, cảm nhận sự chân thành từ đội ngũ nhân viên cùng một cộng đồng bản địa. Sự ấm áp, chân tình và truyền thống sẽ mang đến ‘cảm giác thuộc về’ đầy ấm áp, thân thương ngay từ những giây phút đầu chạm mắt.'}
          </p>
        </div>
      </div>

      {/* Full-width Carousel Area */}
      <div className="about-carousel-wrap">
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
            delay: 4500,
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
              slidesPerView: 3.8,
              spaceBetween: 22
            },
            1280: {
              slidesPerView: 4.2,
              spaceBetween: 24
            }
          }}
          className="about-swiper"
        >
          {values.map((item) => (
            <SwiperSlide key={item.id} className="about-slide">
              <div className="about-card">
                <img
                  src={item.image}
                  alt={item.title}
                  className="about-card-img"
                  loading="lazy"
                />
                <div className="about-card-overlay">
                  <div className="about-card-info">
                    <span className="about-card-cat">{item.subtitle}</span>
                    <h3 className="about-card-name">{item.title}</h3>
                  </div>
                </div>
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
      </div>

      {/* Minimalist Bottom Counter & Navigation Arrows */}
      <div className="about-carousel-controls">
        <button
          type="button"
          className="about-nav-btn prev"
          onClick={handlePrev}
          aria-label="Giá trị trước"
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

        <div className="about-counter">
          <span className="about-counter-current">{activeIndex}</span>
          <span className="about-counter-divider">/</span>
          <span className="about-counter-total">{values.length}</span>
        </div>

        <button
          type="button"
          className="about-nav-btn next"
          onClick={handleNext}
          aria-label="Giá trị tiếp theo"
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
    </section>
  )
}
