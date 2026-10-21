import { FaStar } from 'react-icons/fa'
import { Swiper, SwiperSlide } from 'swiper/react'
import { Pagination, Autoplay } from 'swiper/modules'

import 'swiper/css'
import 'swiper/css/pagination'

const TESTIMONIALS = [
  {
    id: 1,
    avatar: '/images/avatar_customer_1.jpg',
    text: 'Trải nghiệm tuyệt vời! Phòng sạch sẽ, nhân viên thân thiện và dịch vụ chuyên nghiệp. Chắc chắn sẽ quay lại lần nữa!',
    name: 'Linh Linh',
    role: 'Khách hàng',
    stars: 5
  },
  {
    id: 2,
    avatar: '/images/avatar_customer_2.jpg',
    text: 'Trải nghiệm tuyệt vời! Phòng sạch sẽ, nhân viên thân thiện và dịch vụ chuyên nghiệp. Chắc chắn sẽ quay lại lần nữa!',
    name: 'Nguyễn Sâm',
    role: 'Khách hàng',
    stars: 5
  },
  {
    id: 3,
    avatar: '/images/avatar_customer_1.jpg',
    text: 'Trải nghiệm tuyệt vời! Phòng sạch sẽ, nhân viên thân thiện và dịch vụ chuyên nghiệp. Chắc chắn sẽ quay lại lần nữa!',
    name: 'Bạch Ngân',
    role: 'Khách hàng',
    stars: 5
  },
  {
    id: 4,
    avatar: '/images/avatar_customer_2.jpg',
    text: 'Trải nghiệm tuyệt vời! Phòng sạch sẽ, nhân viên thân thiện và dịch vụ chuyên nghiệp. Chắc chắn sẽ quay lại lần nữa!',
    name: 'Lê Hảo',
    role: 'Khách hàng',
    stars: 5
  },
  {
    id: 5,
    avatar: '/images/avatar_customer_2.jpg',
    text: 'Resort tuyệt đẹp với không gian yên bình và ẩm thực độc đáo. Đội ngũ nhân viên luôn nhiệt tình chu đáo.',
    name: 'Thanh Tùng',
    role: 'Khách hàng',
    stars: 5
  },
  {
    id: 6,
    avatar: '/images/avatar_customer_1.jpg',
    text: 'Bể bơi vô cực và các dịch vụ spa đem lại cảm giác thư thái hoàn hảo. Một kỳ nghỉ trên cả mong đợi!',
    name: 'Hải Yến',
    role: 'Khách hàng',
    stars: 5
  },
  {
    id: 7,
    avatar: '/images/avatar_customer_2.jpg',
    text: 'Không gian phòng nghỉ hoàng gia sang trọng và view núi non kỳ vĩ. Chắc chắn tôi sẽ giới thiệu cho bạn bè.',
    name: 'Minh Đức',
    role: 'Khách hàng',
    stars: 5
  },
  {
    id: 8,
    avatar: '/images/avatar_customer_1.jpg',
    text: 'Vị trí đắc địa, thuận tiện tham quan các danh thắng cố đô. Tiện nghi đẳng cấp quốc tế.',
    name: 'Thu Trang',
    role: 'Khách hàng',
    stars: 5
  }
]

export default function TestimonialsSection() {
  return (
    <section className="testimonials-section-clean" id="testimonials">
      <div className="container">
        {/* Section Header */}
        <div className="testimonials-header-clean">
          <span className="testimonials-subtitle-clean">Khách hàng phản hồi</span>
          <h2 className="testimonials-title-clean">
            ĐÁNH GIÁ TÍCH CỰC CỦA KHÁCH HÀNG
          </h2>
        </div>

        {/* Carousel Slider */}
        <div className="testimonials-carousel-wrapper">
          <Swiper
            modules={[Pagination, Autoplay]}
            spaceBetween={24}
            slidesPerView={4}
            slidesPerGroup={4}
            speed={750}
            autoplay={{
              delay: 5000,
              disableOnInteraction: false,
              pauseOnMouseEnter: true
            }}
            pagination={{
              clickable: true,
              renderBullet: (index, className) => {
                return `<span class="${className} custom-testi-bullet" role="button" aria-label="Slide ${index + 1}"><span class="bullet-inner"></span></span>`
              }
            }}
            breakpoints={{
              320: {
                slidesPerView: 1,
                slidesPerGroup: 1,
                spaceBetween: 16
              },
              640: {
                slidesPerView: 2,
                slidesPerGroup: 2,
                spaceBetween: 20
              },
              1024: {
                slidesPerView: 4,
                slidesPerGroup: 4,
                spaceBetween: 24
              }
            }}
            className="testimonials-swiper"
          >
            {TESTIMONIALS.map((t) => (
              <SwiperSlide key={t.id} className="testimonial-swiper-slide">
                <div className="testimonial-card-clean">
                  {/* Circular Avatar */}
                  <div className="card-avatar-circle">
                    <img src={t.avatar} alt={t.name}/>
                  </div>

                  {/* Quote Text */}
                  <p className="card-quote-text">
                    <span className="quote-mark-bold">“</span>
                    {t.text}
                  </p>

                  {/* Author Details */}
                  <h3 className="card-author-name">{t.name}</h3>
                  <span className="card-author-role">{t.role}</span>

                  {/* Stars in Teal */}
                  <div className="card-stars-teal">
                    {Array.from({ length: t.stars }).map((_, i) => (
                      <FaStar key={i}/>
                    ))}
                  </div>
                </div>
              </SwiperSlide>
            ))}
          </Swiper>
        </div>
      </div>
    </section>
  )
}
