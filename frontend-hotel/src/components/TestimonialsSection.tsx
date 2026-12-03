import { useState, useRef, useEffect } from 'react'

import axios from 'axios'
import { Swiper, SwiperSlide } from 'swiper/react'
import { Navigation, Autoplay } from 'swiper/modules'
import { FaStar, FaQuoteLeft } from 'react-icons/fa'

import 'swiper/css'
import 'swiper/css/navigation'

const TESTIMONIALS = [
  {
    id: 1,
    avatar: '/images/avatar_customer_1.jpg',
    name: 'Hoàng Mai Linh',
    role: 'Hà Nội · Du lịch gia đình',
    room: 'Villa Hồ Sen',
    stars: 5,
    text: 'Một kỳ nghỉ tuyệt vời ngoài mong đợi! Không gian xanh mát, không khí trong lành giữa thung lũng Tràng An. Cả gia đình tôi rất thích hồ bơi vô cực và các món ẩm thực bản địa tinh tế tại nhà hàng.'
  },
  {
    id: 2,
    avatar: '/images/avatar_customer_2.jpg',
    name: 'David & Sarah Miller',
    role: 'Du khách từ Vương Quốc Anh',
    room: 'Premier Suite',
    stars: 5,
    text: 'Outstanding resort! The architecture beautifully blends traditional Vietnamese heritage with top-notch modern luxury. Waking up to the mist over the limestone peaks was pure magic.'
  },
  {
    id: 3,
    avatar: '/images/avatar_customer_1.jpg',
    name: 'Trần Minh Đức',
    role: 'TP. Hồ Chí Minh · Cặp đôi',
    room: 'Deluxe View Núi',
    stars: 5,
    text: 'Dịch vụ spa và không gian phòng trà đem lại cảm giác an yên tuyệt đối. Đội ngũ nhân viên luôn niềm nở, chu đáo từ những chi tiết nhỏ nhất. Chắc chắn chúng tôi sẽ trở lại vào mùa sen năm sau.'
  },
  {
    id: 4,
    avatar: '/images/avatar_customer_2.jpg',
    name: 'Nguyễn Thị Hải Yến',
    role: 'Đà Nẵng · Nghỉ dưỡng công tác',
    room: 'Executive Villa',
    stars: 5,
    text: 'Phòng nghỉ bài trí tinh xảo từ chất liệu gỗ và đá tự nhiên. Ban công nhìn thẳng ra rặng núi đá vôi hùng vĩ. Nơi đây thực sự là chốn nghỉ dưỡng lý tưởng để tái tạo năng lượng sau chuỗi ngày bận rộn.'
  },
  {
    id: 5,
    avatar: '/images/avatar_customer_1.jpg',
    name: 'Phạm Thanh Tùng',
    role: 'Hải Phòng · Gia đình 3 thế hệ',
    room: 'Family Garden Villa',
    stars: 5,
    text: 'Khuôn viên resort rất rộng với nhiều cây cối, suối nhỏ và lối đi dạo an yên. Bố mẹ tôi rất thích không khí tĩnh lặng, còn các cháu nhỏ hào hứng đạp xe quanh hồ và bơi lội suốt cả ngày.'
  },
  {
    id: 6,
    avatar: '/images/avatar_customer_2.jpg',
    name: 'Lê Thu Trang',
    role: 'Hà Nội · Nhóm bạn thân',
    room: 'Bungalow Bên Suối',
    stars: 5,
    text: 'Không gian tĩnh lặng, tách biệt hoàn toàn khỏi phố thị xô bồ. Buổi sáng ngồi nhâm nhi tách trà sen ngắm sương giăng trên đỉnh núi non nước Tràng An là trải nghiệm tôi không thể nào quên.'
  }
]

export default function TestimonialsSection() {
  const [content, setContent] = useState<any>({})
  const [activeIndex, setActiveIndex] = useState(2)
  const swiperRef = useRef(null)
  useEffect(() => { axios.get('/api/public/site-contents/home').then((response) => setContent(JSON.parse(response.data?.data || '{}'))).catch(() => {}) }, [])
  const testimonialContent = content.testimonials || {}
  const testimonials = testimonialContent.items?.length ? testimonialContent.items : TESTIMONIALS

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
    <section className="testimonials-section" id="testimonials">
      {/* Header synchronized with GallerySection */}
      <div className="testimonials-header-wrapper">
        <span className="testimonials-eyebrow">{testimonialContent.eyebrow || 'ARECA RESORT · TRẢI NGHIỆM'}</span>
        <h2 className="testimonials-title">{testimonialContent.title || 'Ý KIẾN KHÁCH HÀNG'}</h2>
      </div>

      {/* Swiper Carousel with active slide elevation */}
      <div className="testimonials-carousel-wrap">
        <Swiper
          modules={[Navigation, Autoplay]}
          onSwiper={(swiper) => {
            swiperRef.current = swiper
          }}
          initialSlide={1}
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
          slidesPerView={1.2}
          spaceBetween={16}
          breakpoints={{
            576: {
              slidesPerView: 1.6,
              spaceBetween: 20
            },
            768: {
              slidesPerView: 2.3,
              spaceBetween: 22
            },
            1024: {
              slidesPerView: 3,
              spaceBetween: 24
            },
            1280: {
              slidesPerView: 3.4,
              spaceBetween: 28
            }
          }}
          className="testimonials-swiper"
        >
          {testimonials.map((t, index) => (
            <SwiperSlide key={t.id || index} className="testimonial-slide">
              <div className="testimonial-card">
                {/* Header of card: quote icon & star rating */}
                <div className="testimonial-card-top">
                  <div className="testimonial-quote-icon">
                    <FaQuoteLeft/>
                  </div>
                  <div className="testimonial-stars">
                    {Array.from({ length: t.stars }).map((_, i) => (
                      <FaStar key={i}/>
                    ))}
                  </div>
                </div>

                {/* Testimonial Quote Content */}
                <p className="testimonial-quote-text">
                  “{t.text}”
                </p>

                {/* Author Info and Avatar */}
                <div className="testimonial-author-wrap">
                  <div className="testimonial-avatar">
                    <img src={t.avatar || '/images/avatar_customer_1.jpg'} alt={t.name} loading="lazy"/>
                  </div>
                  <div className="testimonial-author-meta">
                    <h3 className="testimonial-author-name">{t.name}</h3>
                    <span className="testimonial-author-role">{t.role}</span>
                    {t.room && (
                      <span className="testimonial-room-tag">{t.room}</span>
                    )}
                  </div>
                </div>
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
      </div>

      {/* Minimalist Bottom Counter & Navigation Arrows matching GallerySection */}
      <div className="testimonials-carousel-controls">
        <button
          type="button"
          className="testimonials-nav-btn prev"
          onClick={handlePrev}
          aria-label="Đánh giá trước"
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

        <div className="testimonials-counter">
          <span className="testimonials-counter-current">{activeIndex}</span>
          <span className="testimonials-counter-divider">/</span>
          <span className="testimonials-counter-total">{testimonials.length}</span>
        </div>

        <button
          type="button"
          className="testimonials-nav-btn next"
          onClick={handleNext}
          aria-label="Đánh giá tiếp theo"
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
