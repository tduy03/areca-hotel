import { useState, useEffect, useRef, useCallback } from 'react'
import axios from 'axios'
import { useHistory } from 'react-router-dom'
import {
  FaChevronLeft,
  FaChevronRight,
  FaPlay,
  FaArrowRight,
  FaHotel,
  FaUserFriends,
  FaStar,
  FaAward
} from 'react-icons/fa'

const SLIDE_DURATION = 6500 // 6.5s per slide

const SLIDES = [
  {
    id: 1,
    bg: '/images/hero_bg.jpg',
    badge: '✦ ARECA RESORT & SPA ✦ 5 SAO',
    titleLine1: 'Dịch Vụ Nghỉ Dưỡng',
    titleLine2: 'Đẳng Cấp Quốc Tế',
    desc: 'Trải nghiệm không gian nghỉ dưỡng biệt lập giữa thiên nhiên non nước hữu tình với dịch vụ tận tâm và tiện nghi hoàng gia.',
    btnPrimary: { label: 'Khám Phá Phòng', href: '#rooms' },
    btnSecondary: { label: 'Xem Toàn Cảnh Resort', href: '#video' }
  },
  {
    id: 2,
    bg: '/images/room_suite.jpg',
    badge: '✦ KHÔNG GIAN NGHỈ DƯỠNG BIỆT LẬP ✦',
    titleLine1: 'Phòng Nghỉ Hoàng Gia',
    titleLine2: 'Tiện Nghi Đỉnh Cao',
    desc: 'Đắm chìm trong sự thư thái và tĩnh lặng với hệ thống phòng Suite sang trọng, ban công riêng biệt ôm trọn vẻ đẹp kỳ vĩ của núi non.',
    btnPrimary: { label: 'Đặt Phòng Ngay', href: '/rooms/superior' },
    btnSecondary: { label: 'Dịch Vụ Của Chúng Tôi', href: '#services' }
  },
  {
    id: 3,
    bg: '/images/hotel_pool.jpg',
    badge: '✦ THƯ GIÃN TUYỆT ĐỐI NGOÀI TRỜI ✦',
    titleLine1: 'Bể Bơi Vô Cực',
    titleLine2: 'Góc Nhìn Tuyệt Tác',
    desc: 'Hòa mình vào làn nước xanh biếc giữa mây trời, thưởng thức ly cocktail nhiệt đới và ngắm nhìn hoàng hôn lãng mạn buông xuống cố đô.',
    btnPrimary: { label: 'Xem Bộ Sưu Tập', href: '#gallery' },
    btnSecondary: { label: 'Liên Hệ Tư Vấn', href: '#footer' }
  }
]

const STATS = [
  { icon: <FaHotel/>, num: '150+', label: 'Phòng cao cấp' },
  { icon: <FaUserFriends/>, num: '15.000+', label: 'Khách hài lòng' },
  { icon: <FaStar/>, num: '4.9/5', label: 'Điểm đánh giá' },
  { icon: <FaAward/>, num: '25+', label: 'Giải thưởng quốc tế' }
]

// eslint-disable-next-line no-unused-vars
const STATS_STRIP = STATS

export default function Hero() {
  const [configuredSlides, setConfiguredSlides] = useState<any[]>([])
  const [current, setCurrent] = useState(0)
  const [isPaused, setIsPaused] = useState(false)
  const timerRef = useRef(null)

  useEffect(() => {
    axios.get('/api/public/site-contents/home').then((response) => {
      const data = JSON.parse(response.data?.data || '{}')
      if (Array.isArray(data.heroSlides) && data.heroSlides.length) setConfiguredSlides(data.heroSlides)
    }).catch(() => {})
  }, [])
  const slides = configuredSlides.length ? configuredSlides : SLIDES

  const nextSlide = useCallback(() => {
    setCurrent(prev => (prev + 1) % slides.length)
  }, [slides.length])

  const prevSlide = useCallback(() => {
    setCurrent(prev => (prev - 1 + slides.length) % slides.length)
  }, [slides.length])

  const goToSlide = (index) => {
    setCurrent(index)
  }

  // Autoplay management
  useEffect(() => {
    if (isPaused) return

    timerRef.current = setInterval(() => {
      nextSlide()
    }, SLIDE_DURATION)

    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [nextSlide, isPaused, current])

  const history = useHistory()
  const touchStartX = useRef(0)
  const touchEndX = useRef(0)

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX
    touchEndX.current = e.touches[0].clientX
  }

  const handleTouchMove = (e) => {
    touchEndX.current = e.touches[0].clientX
  }

  const handleTouchEnd = () => {
    const diff = touchStartX.current - touchEndX.current
    const minSwipeDistance = 45
    if (diff > minSwipeDistance) {
      nextSlide()
    } else if (diff < -minSwipeDistance) {
      prevSlide()
    }
  }

  const handleHeroAction = (href) => {
    if (!href) return
    if (href.startsWith('#')) {
      const el = document.querySelector(href)
      if (el) el.scrollIntoView({ behavior: 'smooth' })
    } else {
      history.push(href)
    }
  }

  return (
    <section
      className="hero"
      id="hero"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      {/* Top Autoplay Progress Bar */}
      <div className="hero-progress-track">
        <div
          key={`bar-${current}-${isPaused}`}
          className={`hero-progress-fill ${isPaused ? 'paused' : ''}`}
          style={{ animationDuration: `${SLIDE_DURATION}ms` }}
        />
      </div>

      {/* Background Slides with Ken Burns Effect */}
      <div className="hero-slides-wrapper">
        {slides.map((slide, idx) => {
          const isActive = idx === current
          return (
            <div
              key={slide.id}
              className={`hero-slide ${isActive ? 'active' : ''}`}
              aria-hidden={!isActive}
            >
              <div
                className="hero-slide-bg"
                style={{ backgroundImage: `url('${slide.bg}')` }}
              />
              <div className="hero-slide-overlay"/>
            </div>
          )
        })}
      </div>

      {/* Layer-based Content with Staggered Entrance Animations */}
      <div className="container hero-content-container">
        <div className="hero-content" key={`content-${current}`}>
          {/* Layer 1: Luxury Badge */}
          <div className="hero-badge-wrap">
            <span className="hero-badge-line"/>
            <span className="hero-badge">{slides[current]?.badge}</span>
            <span className="hero-badge-line"/>
          </div>

          {/* Layer 2: Big Dramatic Title */}
          <h1 className="hero-title">
            <span className="hero-title-row title-row-1">{slides[current]?.titleLine1}</span>
            <span className="hero-title-row title-row-2">
              <span className="hero-gold-text">{slides[current]?.titleLine2}</span>
            </span>
          </h1>

          {/* Layer 3: Description */}
          <p className="hero-desc">{slides[current]?.desc}</p>

          {/* Layer 4: Action Buttons */}
          <div className="hero-buttons">
            <button
              className="btn-hero-primary"
              onClick={() => handleHeroAction(slides[current]?.primaryHref || slides[current]?.btnPrimary?.href)}
            >
              <span>{slides[current]?.primaryLabel || slides[current]?.btnPrimary?.label}</span>
              <FaArrowRight className="btn-arrow-icon"/>
            </button>
            <button
              className="btn-hero-glass"
              onClick={() => handleHeroAction(slides[current]?.secondaryHref || slides[current]?.btnSecondary?.href)}
            >
              <span className="btn-play-icon"><FaPlay/></span>
              <span>{slides[current]?.secondaryLabel || slides[current]?.btnSecondary?.label}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Circular Glassmorphic Navigation Buttons */}
      <button
        className="slider-nav-btn slider-prev"
        onClick={prevSlide}
        aria-label="Slide trước"
      >
        <FaChevronLeft/>
      </button>
      <button
        className="slider-nav-btn slider-next"
        onClick={nextSlide}
        aria-label="Slide tiếp theo"
      >
        <FaChevronRight/>
      </button>

      {/* Bottom Floating Controls: Fraction Counter & Dots */}
      <div className="hero-controls-bar">
        <div className="hero-fraction">
          <span className="fraction-current">
            {String(current + 1).padStart(2, '0')}
          </span>
          <span className="fraction-divider">/</span>
          <span className="fraction-total">
            {String(slides.length).padStart(2, '0')}
          </span>
        </div>

        <div className="hero-dots">
          {slides.map((_, i) => (
            <button
              key={i}
              className={`hero-dot ${i === current ? 'active' : ''}`}
              onClick={() => goToSlide(i)}
              aria-label={`Chuyển tới slide ${i + 1}`}
            >
              <span className="dot-fill"/>
            </button>
          ))}
        </div>
      </div>

      {/* Scroll Down Indicator */}
      <div
        className="hero-scroll-indicator"
        onClick={() => handleHeroAction('#booking')}
        role="button"
        tabIndex={0}
      >
        <div className="mouse-wheel-box">
          <span className="mouse-wheel-dot"/>
        </div>
        <span className="scroll-text">Khám phá</span>
      </div>
    </section>
  )
}
