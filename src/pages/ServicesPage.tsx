import { useEffect, useState, useRef } from 'react'
import { useHistory } from 'react-router-dom'
import { Swiper, SwiperSlide } from 'swiper/react'
import { Navigation, Autoplay } from 'swiper/modules'
import axios from 'axios'
import {
  FaUtensils,
  FaConciergeBell,
  FaSwimmingPool,
  FaSpa,
  FaGlassCheers,
  FaShuttleVan,
  FaCompass,
  FaUserTie,
  FaArrowRight,
  FaCheck,
  FaChevronLeft,
  FaChevronRight
} from 'react-icons/fa'

import 'swiper/css'
import 'swiper/css/navigation'

const CAROUSEL_SERVICES = [
  {
    id: 1,
    title: 'CHỈ QUÁN SPA',
    category: 'SPA & TRỊ LIỆU THẢO MỘC',
    desc: 'Ốc đảo tĩnh lặng lấy cảm hứng từ y học cổ truyền, khơi nguồn cân bằng sâu bên trong thân - tâm - trí.',
    img: '/images/services/service_spa.jpg'
  },
  {
    id: 2,
    title: 'TEA HOUSE TRÀ ĐẠO',
    category: 'VĂN HÓA TRUYỀN THỐNG',
    desc: 'Thưởng trà an yên giữa khung cảnh núi non Ninh Bình hùng vĩ và hương sen ngan ngát thanh tao.',
    img: '/images/services/service_teahouse.jpg'
  },
  {
    id: 3,
    title: 'POOLSIDE RETREAT',
    category: 'HỒ BƠI VÔ CỰC BỐN MÙA',
    desc: 'Thả mình vào làn nước mát lành, thưởng thức mocktail tinh tế và ngắm hoàng hôn buông lãng mạn.',
    img: '/images/services/service_poolside.jpg'
  },
  {
    id: 4,
    title: 'NHÀ HÀNG 5 SAO',
    category: 'ẨM THỰC TINH HOA Á - ÂU',
    desc: 'Hành trình mỹ vị hòa quyện giữa đặc sản trứ danh đất cố đô Hoa Lư và ẩm thực đương đại đỉnh cao.',
    img: '/images/hotel_about.jpg'
  },
  {
    id: 5,
    title: 'XE RIÊNG ĐƯA ĐÓN',
    category: 'DI CHUYỂN CAO CẤP 24/7',
    desc: 'Hệ thống xe sang đưa đón sân bay và các danh thắng chu đáo, tài xế lịch thiệp và am hiểu địa phương.',
    img: '/images/about/about_cuoc_song.jpg'
  },
  {
    id: 6,
    title: 'TOUR DI SẢN TRÀNG AN',
    category: 'DU NGOẠN & KHÁM PHÁ',
    desc: 'Trải nghiệm du thuyền nan ngắm non xanh nước biếc qua các hang động kỳ ảo và đền đài cổ kính.',
    img: '/images/about/about_thien_nhien.jpg'
  },
  {
    id: 7,
    title: 'HỘI NGHỊ & TIỆC CƯỚI',
    category: 'SỰ KIỆN ĐẲNG CẤP',
    desc: 'Không gian mở thanh lịch ngập tràn ánh sáng tự nhiên cùng trang thiết bị âm thanh ánh sáng tối tân.',
    img: '/images/gallery/gallery_balcony_villa.jpg'
  },
  {
    id: 8,
    title: 'YOGA & THIỀN ĐỊNH',
    category: 'TÁI SINH NĂNG LƯỢNG',
    desc: 'Lớp học yoga sớm mai đón sương sớm giữa thung lũng, giải phóng căng thẳng và làm mới tâm hồn.',
    img: '/images/about/about_tam_an.jpg'
  }
]

const SERVICES_LIST = [
  {
    num: '01',
    title: 'Nhà Hàng Ẩm Thực 5 Sao',
    desc: 'Thưởng thức phong vị tinh tế kết hợp hài hòa giữa ẩm thực truyền thống Việt Nam và các món Á - Âu sang trọng.',
    icon: <FaUtensils/>
  },
  {
    num: '02',
    title: 'Dịch Vụ Phòng Chu Đáo 24/7',
    desc: 'Đội ngũ phục vụ tận tâm, sẵn sàng đáp ứng mọi nhu cầu ẩm thực và tiện nghi trong phòng mọi thời khắc.',
    icon: <FaConciergeBell/>
  },
  {
    num: '03',
    title: 'Bể Bơi Vô Cực Bốn Mùa',
    desc: 'Thư giãn tuyệt đối trong làn nước trong vắt với tầm nhìn ôm trọn núi non hùng vĩ và thung lũng mây mờ.',
    icon: <FaSwimmingPool/>
  },
  {
    num: '04',
    title: 'Chỉ Quán Spa & Trị Liệu',
    desc: 'Các liệu trình massage, ngâm tắm thảo mộc thiên nhiên phục hồi năng lượng thể chất và xua tan mệt mỏi.',
    icon: <FaSpa/>
  },
  {
    num: '05',
    title: 'Phòng Hội Nghị & Sự Kiện',
    desc: 'Không gian hội nghị sang trọng, tiện nghi chuẩn mực cho các sự kiện doanh nghiệp và tiệc riêng tư.',
    icon: <FaGlassCheers/>
  },
  {
    num: '06',
    title: 'Xe Đưa Đón Riêng Sân Bay',
    desc: 'Đưa đón tận nơi an toàn, nhanh chóng với dàn xe đời mới và dịch vụ hỗ trợ hành lý chuyên nghiệp.',
    icon: <FaShuttleVan/>
  },
  {
    num: '07',
    title: 'Tour Khám Phá Địa Phương',
    desc: 'Tour khám phá di sản Tràng An, Tam Cốc, Bái Đính được thiết kế riêng biệt với hướng dẫn viên tận tâm.',
    icon: <FaCompass/>
  },
  {
    num: '08',
    title: 'Lễ Tân & Quản Gia 24/7',
    desc: 'Luôn sẵn sàng hỗ trợ giải đáp, gợi ý điểm tham quan và chăm sóc chuyến nghỉ dưỡng trọn vẹn từng khoảnh khắc.',
    icon: <FaUserTie/>
  }
]

export default function ServicesPage({ onNavigateHome }) {
  const history = useHistory()
  const swiperRef = useRef(null)
  const [activeServiceIndex, setActiveServiceIndex] = useState(1)
  const [configuredServices, setConfiguredServices] = useState<any[]>([])
  const [content, setContent] = useState<any>({})

  useEffect(() => {
    axios
      .get('/api/public/services')
      .then((r) => setConfiguredServices(r.data.data || []))
      .catch(() => {})
    axios
      .get('/api/public/site-contents/service')
      .then((r) => setContent(JSON.parse(r.data.data || '{}')))
      .catch(() => {})
  }, [])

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

  const handleScrollToCarousel = () => {
    const el = document.getElementById('signature-services')
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' })
    }
  }

  return (
    <div className="services-page">
      {/* 1. Page Title Hero Banner with Panoramic Mood */}
      <section className="page-hero-banner">
        <div
          className="page-hero-bg"
          style={{ backgroundImage: "url('/images/about_hero_banner.jpg')" }}
        />
        <div className="page-hero-overlay"/>
        <div className="container page-hero-content">
          <span className="page-hero-eyebrow">ARECA RESORT · TRẢI NGHIỆM ĐỈNH CAO</span>
          <h1 className="page-hero-title">DỊCH VỤ & TIỆN ÍCH</h1>
          <div className="page-breadcrumb">
            <button
              className="breadcrumb-link"
              onClick={onNavigateHome}
              type="button"
            >
              Trang chủ
            </button>
            <span className="breadcrumb-dot">•</span>
            <span className="breadcrumb-current">Dịch vụ</span>
          </div>
        </div>
      </section>

      {/* 2. Service Intro Section (Resort Cream Background) */}
      <section className="services-intro-section">
        <div className="container">
          <div className="services-intro-grid">
            {/* Left: Text Content */}
            <div className="services-intro-content">
              <span className="services-intro-eyebrow">
                {content.introEyebrow || 'TRẢI NGHIỆM ĐẲNG CẤP · NGHỈ DƯỠNG TRỌN VẸN'}
              </span>
              <h2 className="services-intro-title">
                {content.introTitle || 'TÁI TẠO NĂNG LƯỢNG & TẬN HƯỞNG TỪNG KHOẢNH KHẮC'}
              </h2>
              <p className="services-intro-desc">
                {content.introDescription ||
                  'Areca Resort là điểm đến lý tưởng cho kỳ nghỉ tái sinh năng lượng, nơi kết hợp hài hòa giữa nét đẹp văn hoá bản địa, sự tận tâm của đội ngũ phục vụ và hệ thống tiện ích đạt chuẩn nghỉ dưỡng 5 sao. Dù là một buổi thưởng trà an yên, liệu trình spa thảo mộc hay bữa tối lãng mạn bên hồ bơi, chúng tôi luôn trân trọng từng phút giây của quý khách.'}
              </p>

              {/* Signature Perks Checklist */}
              <ul className="services-perks-list">
                <li className="services-perk-item">
                  <span className="services-perk-icon"><FaCheck/></span>
                  <span>Liệu trình spa thảo mộc & phục hồi năng lượng chuyên sâu</span>
                </li>
                <li className="services-perk-item">
                  <span className="services-perk-icon"><FaCheck/></span>
                  <span>Nghệ thuật trà đạo cổ truyền giữa thung lũng non nước kỳ vĩ</span>
                </li>
                <li className="services-perk-item">
                  <span className="services-perk-icon"><FaCheck/></span>
                  <span>Ẩm thực thực dưỡng hòa quyện phong vị đặc sản cố đô Hoa Lư</span>
                </li>
              </ul>

              <div className="services-intro-actions">
                <button
                  className="btn-services-gold"
                  onClick={handleScrollToCarousel}
                  type="button"
                >
                  <span>Khám phá dịch vụ</span>
                  <FaArrowRight/>
                </button>
                <button
                  className="btn-services-outline"
                  onClick={() => history.push('/contact')}
                  type="button"
                >
                  <span>Liên hệ tư vấn</span>
                </button>
              </div>
            </div>

            {/* Right: 2 Staggered Vertical Photos */}
            <div className="services-intro-photos">
              <div className="service-photo-col col-1">
                <img
                  src={content.serviceImage1 || '/images/services_spa_indoor.jpg'}
                  alt="Không gian thư giãn spa cao cấp tại Areca Resort"
                />
              </div>
              <div className="service-photo-col col-2">
                <img
                  src={content.serviceImage2 || '/images/services_pool_hat.jpg'}
                  alt="Thư giãn bên hồ bơi vô cực ngắm hoàng hôn"
                />
              </div>
              <div className="services-photo-badge">
                ★ DỊCH VỤ 5 SAO · TRẢI NGHIỆM ĐỈNH CAO
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. SIGNATURE SERVICES CAROUSEL SECTION (Specular Mirror Effect) */}
      <section className="services-carousel-section" id="signature-services">
        <div className="services-carousel-header">
          <span className="services-carousel-eyebrow">BỘ SƯU TẬP TRẢI NGHIỆM ĐỘC BẢN</span>
          <h2 className="services-carousel-title">DỊCH VỤ NGHỈ DƯỠNG NỔI BẬT</h2>
          <p className="services-carousel-desc">
            Mỗi trải nghiệm tại Areca Resort đều được tạo tác tỉ mỉ nhằm đánh thức
            mọi giác quan, mang đến sự an yên và tái tạo trọn vẹn thân - tâm - trí
            giữa thiên nhiên Ninh Bình.
          </p>
        </div>

        {/* Full-width Swiper Carousel */}
        <div className="services-swiper-wrap">
          <Swiper
            modules={[Navigation, Autoplay]}
            onSwiper={(swiper) => {
              swiperRef.current = swiper
              swiper.slideToLoop(0, 0)
              setActiveServiceIndex(1)
            }}
            initialSlide={0}
            centeredSlides
            loop
            speed={700}
            autoplay={{
              delay: 4000,
              disableOnInteraction: false,
              pauseOnMouseEnter: true
            }}
            onRealIndexChange={(swiper) => {
              setActiveServiceIndex(swiper.realIndex + 1)
            }}
            slidesPerView={1.25}
            spaceBetween={16}
            breakpoints={{
              640: {
                slidesPerView: 2.2,
                spaceBetween: 20
              },
              1024: {
                slidesPerView: 3.2,
                spaceBetween: 24
              },
              1440: {
                slidesPerView: 3.8,
                spaceBetween: 28
              }
            }}
            className="services-swiper"
          >
            {CAROUSEL_SERVICES.map((item) => (
              <SwiperSlide key={item.id} className="services-slide">
                <div className="services-card" tabIndex={0}>
                  <img
                    src={item.img}
                    alt={item.title}
                    className="services-card-img"
                    loading="lazy"
                  />

                  {/* Specular Mirror Glare Effect */}
                  <div className="services-mirror-shine"/>
                  <div className="services-mirror-overlay"/>

                  {/* Card Content Overlay */}
                  <div className="services-card-overlay">
                    <div className="services-card-top">
                      <span className="services-card-category">{item.category}</span>
                      <p className="services-card-desc">{item.desc}</p>
                    </div>
                    <div className="services-card-bottom">
                      <h3 className="services-card-title">{item.title}</h3>
                    </div>
                  </div>

                  {/* Vertical Title along the edge */}
                  <div className="services-vertical-wrap">
                    <span className="services-vertical-title">{item.title}</span>
                  </div>
                </div>
              </SwiperSlide>
            ))}
          </Swiper>
        </div>

        {/* Carousel Navigation Controls & Counter */}
        <div className="services-controls">
          <button
            type="button"
            className="services-nav-btn prev"
            onClick={handlePrev}
            aria-label="Previous service slide"
          >
            <FaChevronLeft/>
          </button>

          <div className="services-counter">
            <span className="services-counter-curr">{activeServiceIndex}</span>
            <span className="services-counter-sep">/</span>
            <span className="services-counter-total">{CAROUSEL_SERVICES.length}</span>
          </div>

          <button
            type="button"
            className="services-nav-btn next"
            onClick={handleNext}
            aria-label="Next service slide"
          >
            <FaChevronRight/>
          </button>
        </div>
      </section>

      {/* 4. DETAILED SERVICES DIRECTORY (8-Grid with Porcelain Cards) */}
      <section className="services-grid-section">
        <div className="container">
          <div className="services-grid-header">
            <span className="services-grid-eyebrow">{content.gridEyebrow || 'TIỆN NGHI HOÀN HẢO'}</span>
            <h2 className="services-grid-title">{content.gridTitle || 'DANH MỤC DỊCH VỤ & TIỆN NGHI CAO CẤP'}</h2>
            <p className="services-grid-desc">
              {content.gridDescription ||
                'Hệ thống tiện ích đồng bộ mang đến trải nghiệm lưu trú tiện nghi, an tâm tuyệt đối cho mọi kỳ nghỉ của quý khách cùng người thân.'}
            </p>
          </div>

          <div className="services-cards-8-grid">
            {(content.cards?.length
              ? content.cards.map((item, index) => ({
                ...item,
                num: item.label || String(index + 1).padStart(2, '0'),
                desc: item.description,
                icon: <FaConciergeBell/>
              }))
              : configuredServices.length
                ? configuredServices.map((item, index) => ({
                  ...item,
                  num: String(index + 1).padStart(2, '0'),
                  title: item.name,
                  desc: item.summary,
                  icon: item.imageUrl
                    ? (
                      <img
                        src={item.imageUrl}
                        alt=""
                        style={{
                          width: 32,
                          height: 32,
                          objectFit: 'cover',
                          borderRadius: 6
                        }}
                      />
                      )
                    : (
                      <FaConciergeBell/>
                      )
                }))
                : SERVICES_LIST
            ).map((item) => (
              <div className="service-feature-card" key={item.id || item.num} tabIndex={0}>
                <div className="service-card-top-row">
                  <div className="service-card-num">{item.num}</div>
                  <div className="service-icon-emblem">{item.icon}</div>
                </div>
                <h3 className="service-feature-title">{item.title}</h3>
                <p className="service-feature-desc">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. SERVICES CALL TO ACTION SECTION */}
      <section className="services-cta-section">
        <div className="container">
          <div className="services-cta-card">
            <span className="services-cta-eyebrow">ARECA RESORT · TRẢI NGHIỆM ĐỘC BẢN</span>
            <h2 className="services-cta-title">
              BẠN CẦN THIẾT KẾ TRẢI NGHIỆM NGHỈ DƯỠNG RIÊNG BIỆT?
            </h2>
            <p className="services-cta-desc">
              Đội ngũ tư vấn viên của chúng tôi luôn sẵn sàng hỗ trợ 24/7 để mang đến chuyến đi
              hoàn hảo nhất theo sở thích và lịch trình riêng của gia đình bạn.
            </p>
            <div className="services-cta-actions">
              <button
                type="button"
                className="btn-cta-gold"
                onClick={() => history.push('/contact')}
              >
                <span>Liên hệ đặt dịch vụ</span>
              </button>
              <button
                type="button"
                className="btn-cta-glass"
                onClick={() => history.push('/rooms')}
              >
                <span>Khám phá phòng nghỉ</span>
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
