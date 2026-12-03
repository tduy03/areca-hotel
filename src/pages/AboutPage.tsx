import { useState, useRef, useEffect } from 'react'
import axios from 'axios'
import { Link } from 'react-router-dom'
import { Swiper, SwiperSlide } from 'swiper/react'
import { Navigation, Autoplay } from 'swiper/modules'
import {
  FaCheck,
  FaPlay,
  FaPlus,
  FaMinus,
  FaUtensils,
  FaConciergeBell,
  FaSwimmingPool,
  FaCalendarAlt,
  FaArrowRight,
  FaTimes
} from 'react-icons/fa'

import 'swiper/css'
import 'swiper/css/navigation'

const RESORT_SPACES = [
  {
    id: 1,
    title: 'CUỘC SỐNG AN YÊN',
    subtitle: 'Lối Nhỏ Ven Suối & Vườn Sen',
    desc: 'Hòa mình vào nhịp sống bình dị, an yên giữa thiên nhiên xanh mát ngút ngàn.',
    img: '/images/about/about_cuoc_song.jpg'
  },
  {
    id: 2,
    title: 'TÍNH CHÂN THẬT',
    subtitle: 'Kiến Trúc Mái Ngói Cổ Truyền',
    desc: 'Nét đẹp kiến trúc Bắc Bộ mộc mạc và sự đón tiếp nồng hậu, chân thành từ tâm.',
    img: '/images/about/about_tinh_chan_that.jpg'
  },
  {
    id: 3,
    title: 'NON NƯỚC KỲ VĨ',
    subtitle: 'Tuyệt Tác Thiên Nhiên Tràng An',
    desc: 'Non xanh nước biếc ôm trọn khuôn viên resort tạo nên bức tranh thủy mặc huyền ảo.',
    img: '/images/about/about_thien_nhien.jpg'
  },
  {
    id: 4,
    title: 'BẢN SẮC TRÀ ĐẠO',
    subtitle: 'Không Gian Thưởng Trà & Đàm Đạo',
    desc: 'Gìn giữ tinh hoa văn hóa truyền thống, thưởng thức những tách trà sen thơm ngát.',
    img: '/images/about/about_ban_sac.jpg'
  },
  {
    id: 5,
    title: 'TÂM AN THƯ THÁI',
    subtitle: 'Liệu Trình Spa & Thảo Mộc',
    desc: 'Khoảng lặng thư thái, tái tạo trọn vẹn năng lượng thể chất và tâm hồn thanh tịnh.',
    img: '/images/about/about_tam_an.jpg'
  },
  {
    id: 6,
    title: 'HỒ BƠI VÔ CỰC',
    subtitle: 'Tầm Nhìn Ôm Trọn Núi Non',
    desc: 'Thư giãn tuyệt đối trong làn nước mát lành giữa thung lũng mây trời đại ngàn.',
    img: '/images/hotel_pool.jpg'
  },
  {
    id: 7,
    title: 'BAN CÔNG BIỆT THỰ',
    subtitle: 'Kiến Trúc Hòa Cùng Thiên Nhiên',
    desc: 'Thiết kế mở đón gió mát lành và bóng dừa xanh rì rào đặc trưng xứ cố đô.',
    img: '/images/gallery/gallery_balcony_villa.jpg'
  },
  {
    id: 8,
    title: 'THƯ GIÃN TINH KHÔI',
    subtitle: 'Phòng Tắm Mở View Núi Non',
    desc: 'Tận hưởng khoảnh khắc an yên với tầm nhìn bao trọn thảm thực vật nhiệt đới.',
    img: '/images/gallery/gallery_bath_mirror.jpg'
  },
  {
    id: 9,
    title: 'PHÒNG NGHỈ THƯỢNG HẠNG',
    subtitle: 'Nội Thất Gỗ & View Toàn Cảnh',
    desc: 'Không gian nghỉ ngơi tiện nghi chuẩn 5 sao với chất liệu gỗ tự nhiên ấm cúng.',
    img: '/images/room_luxury.jpg'
  },
  {
    id: 10,
    title: 'HOÀNG HÔN VỌNG CẢNH',
    subtitle: 'Vọng Lầu Ngắm Cảnh Thung Lũng',
    desc: 'Chiêm ngưỡng hoàng hôn buông dần sau rặng núi đá vôi kỳ vĩ của đất cố đô.',
    img: '/images/gallery/gallery_room_gazebo.jpg'
  }
]

const FAQ_ITEMS = [
  {
    q: '01. Giờ nhận phòng và trả phòng tại khách sạn là mấy giờ?',
    a: 'Giờ nhận phòng tiêu chuẩn là từ 14:00 chiều và trả phòng trước 12:00 trưa hôm sau. Quý khách có nhu cầu nhận phòng sớm hoặc trả phòng muộn vui lòng liên hệ trước với bộ phận lễ tân để được hỗ trợ chu đáo nhất.'
  },
  {
    q: '02. Khách sạn có dịch vụ đưa đón sân bay và ga tàu không?',
    a: 'Có, Areca Resort cung cấp dịch vụ xe riêng đưa đón cao cấp từ sân bay Nội Bài, Cát Bi hoặc ga Ninh Bình về tận resort. Quý khách vui lòng thông báo lịch trình bay tối thiểu 24 giờ trước giờ khởi hành.'
  },
  {
    q: '03. Khách sạn có các tiện ích và loại phòng nào?',
    a: 'Chúng tôi sở hữu đa dạng các hạng phòng nghỉ từ Deluxe, Grand Suite đến các căn Villa biệt lập view hồ và núi. Tiện ích bao gồm bể bơi vô cực, khu spa thảo dược, nhà hàng ẩm thực bản địa và phòng trà thiền định.'
  },
  {
    q: '04. Khách sạn có cung cấp dịch vụ tour du lịch khám phá Ninh Bình không?',
    a: 'Đội ngũ chăm sóc khách hàng của chúng tôi sẵn sàng tư vấn và tổ chức các chuyến du ngoạn riêng biệt tới quần thể Tràng An, Tam Cốc - Bích Động, chùa Bái Đính và Cố đô Hoa Lư với hướng dẫn viên chuyên nghiệp.'
  }
]

export default function AboutPage({ onNavigateHome }) {
  // Accordion open/close state for FAQ
  const [openFaq, setOpenFaq] = useState(0) // Default item 0 is open, matching design
  const [activeSpaceIndex, setActiveSpaceIndex] = useState(1)
  const [isVideoModalOpen, setIsVideoModalOpen] = useState(false)
  const [content, setContent] = useState<any>({})
  const [configuredNews, setConfiguredNews] = useState<any[]>([])
  const swiperRef = useRef(null)

  useEffect(() => {
    axios.get('/api/public/site-contents/about')
      .then((response) => setContent(JSON.parse(response.data.data || '{}')))
      .catch(() => {})
  }, [])

  useEffect(() => {
    axios.get('/api/public/site-contents/news').then((response) => {
      const rawData = response.data?.data || '{}'
      const newsConfig = typeof rawData === 'string' ? JSON.parse(rawData) : rawData
      const posts = Array.isArray(newsConfig.posts) ? newsConfig.posts : []
      const published = posts
        .filter((post: any) => post.status !== 'DRAFT')
        .sort((first: any, second: any) => new Date(second.date || 0).getTime() - new Date(first.date || 0).getTime())
        .slice(0, 3)
        .map((post: any, index: number) => ({
          id: post.id || post.slug || `news-${index}`,
          img: post.image || '/images/hotel_about.jpg',
          date: post.date ? new Date(post.date).toLocaleDateString('vi-VN') : '',
          title: post.title || 'Bài viết chưa đặt tên',
          desc: post.excerpt || post.summary || ''
        }))

      if (published.length) setConfiguredNews(published)
    }).catch(() => {})
  }, [])

  const toggleFaq = (index) => {
    setOpenFaq(openFaq === index ? -1 : index)
  }

  const handlePrevSpace = () => {
    if (swiperRef.current) {
      swiperRef.current.slidePrev()
    }
  }

  const handleNextSpace = () => {
    if (swiperRef.current) {
      swiperRef.current.slideNext()
    }
  }

  const STATS_ITEMS = content.stats?.length
    ? content.stats.map((item) => ({ num: item.number, suffix: item.suffix, label: item.label }))
    : [
        { num: '33', suffix: '+', label: 'Phòng nghỉ & Villa cao cấp' },
        { num: '60', suffix: '+', label: 'Nhân viên phục vụ tận tâm' },
        { num: '168', suffix: '+', label: 'Đánh giá 5 sao xuất sắc' },
        { num: '99', suffix: '%', label: 'Khách hàng hài lòng quay lại' }
      ]

  const BLOG_ITEMS = [
    {
      img: '/images/hotel_about.jpg',
      date: '15/09/2026',
      title: 'Kế Hoạch Nghỉ Dưỡng Thảnh Thơi Cho Gia Đình Giữa Mùa Sen',
      desc: 'Bí quyết lựa chọn căn villa hướng hồ lý tưởng và tận hưởng các tiện ích sinh thái trọn vẹn cho mọi lứa tuổi.'
    },
    {
      img: '/images/room_luxury.jpg',
      date: '12/09/2026',
      title: 'Khám Phá Tinh Hoa Ẩm Thực Cố Đô Tại Nhà Hàng Areca',
      desc: 'Thưởng thức những phong vị đặc sản Ninh Bình độc đáo được nâng tầm bởi bàn tay tài hoa của các bếp trưởng.'
    },
    {
      img: '/images/room_suite.jpg',
      date: '08/09/2026',
      title: '5 Trải Nghiệm Chữa Lành Thân - Tâm - Trí Không Thể Bỏ Lỡ',
      desc: 'Ngắm sương sớm trên đỉnh núi, thưởng trà sen chiều, liệu trình ngâm chân thảo mộc và đạp xe quanh thung lũng.'
    }
  ]
  const displayedNews = configuredNews.length ? configuredNews : BLOG_ITEMS

  return (
    <div className="about-page">
      {/* 1. Page Title Hero Banner with Panoramic Mood */}
      <section className="page-hero-banner">
        <div
          className="page-hero-bg"
          style={{ backgroundImage: "url('/images/about_hero_banner.jpg')" }}
        />
        <div className="page-hero-overlay"/>
        <div className="container page-hero-content">
          <span className="page-hero-eyebrow">ARECA RESORT · HOA LƯ</span>
          <h1 className="page-hero-title">GIỚI THIỆU</h1>
          <div className="page-breadcrumb">
            <button
              type="button"
              className="breadcrumb-link"
              onClick={onNavigateHome}
            >
              Trang chủ
            </button>
            <span className="breadcrumb-sep">/</span>
            <span className="breadcrumb-current">Về chúng tôi</span>
          </div>
        </div>
      </section>

      {/* 2. Welcome & About Section - Luxury Heritage Tone */}
      <section className="about-intro-section">
        <div className="container">
          <div className="about-intro-grid">
            {/* Left: Composite Photos */}
            <div className="about-photos-composite">
              <div className="photo-item photo-top">
                <img
                  src={content.introImageUrl || '/images/about_pool_relax.jpg'}
                  alt="Khách thư giãn bên hồ bơi vô cực"
                  loading="lazy"
                />
              </div>

              <div className="photo-item photo-bottom">
                <img
                  src={content.introSecondImageUrl || '/images/room_superior.jpg'}
                  alt="Phòng nghỉ phong cách gỗ mộc ấm áp"
                  loading="lazy"
                />
              </div>

              <button
                type="button"
                className="photo-badge-video"
                onClick={() => setIsVideoModalOpen(true)}
              >
                <div className="video-play-btn">
                  <FaPlay/>
                </div>
                <span>Xem video giới thiệu</span>
              </button>
            </div>

            {/* Right: Story & 4 Core Strengths */}
            <div className="about-intro-content">
              <span className="section-subtitle">{content.introEyebrow || 'NỀN TẢNG DI SẢN & ĐẲNG CẤP'}</span>
              <h2 className="section-title">
                {content.introTitle
                  ? (
                      content.introTitle
                    )
                  : (
                    <>CHÀO MỪNG ĐẾN VỚI <br/> ARECA RESORT</>
                    )}
              </h2>
              <p className="section-desc">
                {content.introDescription ||
                  'Tọa lạc tại vị trí đắc địa giữa lòng danh thắng cố đô Ninh Bình, Areca Resort mang đến cho quý khách trải nghiệm nghỉ dưỡng 5 sao chuẩn mực. Nơi đây là điểm giao thoa hoàn hảo giữa nét kiến trúc thanh lịch Bắc Bộ và không gian bình yên tuyệt đối của núi non sông nước Tràng An.'}
              </p>

              <div className="about-features-2x2">
                {(content.introFeatures?.filter((item) => item.title)?.length
                  ? content.introFeatures.filter((item) => item.title)
                  : [
                      { title: 'Kiến trúc bản sắc', description: 'Mái ngói cổ truyền, cột gỗ và vật liệu đá tự nhiên hòa hợp tuyệt đối cùng cảnh quan.' },
                      { title: 'Dịch vụ chuẩn mực', description: 'Đội ngũ nhân viên tận tình, thấu hiểu luôn sẵn sàng phục vụ 24/7 với nụ cười thân thiện.' },
                      { title: 'Tọa độ đắc địa', description: 'Nằm ngay cạnh các di sản văn hóa và thiên nhiên nổi tiếng, thuận tiện di chuyển tham quan.' },
                      { title: 'Tiện nghi thượng hạng', description: 'Hồ bơi vô cực giữa núi, nhà hàng ẩm thực bản địa, khu spa thảo dược và trà viện an yên.' }
                    ]
                ).map((feature, index) => (
                  <div className="feature-item" key={`${feature.title}-${index}`}>
                    <div className="feature-check"><FaCheck/></div>
                    <div className="feature-text"><h4>{feature.title}</h4><p>{feature.description}</p></div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. SIGNATURE RESORT SPACES & CORE VALUES CAROUSEL (Đồng bộ chuẩn Gallery) */}
      <section className="about-spaces-carousel-section">
        <div className="about-spaces-header-wrapper">
          <span className="about-spaces-eyebrow">ARECA RESORT · TRIẾT LÝ NGHỈ DƯỠNG</span>
          <h2 className="about-spaces-title">KHÔNG GIAN & GIÁ TRỊ CỐT LÕI</h2>
          <p className="about-spaces-desc">
            Khám phá những nét chấm phá đặc sắc kiến tạo nên trải nghiệm nghỉ dưỡng khác biệt tại Areca Resort.
          </p>
        </div>

        {/* Swiper Carousel with Center Scaling */}
        <div className="about-spaces-swiper-wrap">
          <Swiper
            modules={[Navigation, Autoplay]}
            onSwiper={(swiper) => {
              swiperRef.current = swiper
              swiper.slideToLoop(0, 0)
              setActiveSpaceIndex(1)
            }}
            initialSlide={0}
            centeredSlides
            loop
            slideToClickedSlide
            speed={600}
            autoplay={{
              delay: 4500,
              disableOnInteraction: false,
              pauseOnMouseEnter: true
            }}
            onRealIndexChange={(swiper) => {
              setActiveSpaceIndex(swiper.realIndex + 1)
            }}
            onSlideChange={(swiper) => {
              setActiveSpaceIndex(swiper.realIndex + 1)
            }}
            slidesPerView={1.3}
            spaceBetween={16}
            breakpoints={{
              576: {
                slidesPerView: 2,
                spaceBetween: 18
              },
              768: {
                slidesPerView: 2.6,
                spaceBetween: 20
              },
              1024: {
                slidesPerView: 3.2,
                spaceBetween: 22
              },
              1280: {
                slidesPerView: 3.8,
                spaceBetween: 24
              }
            }}
            className="about-spaces-swiper"
          >
            {RESORT_SPACES.map((space) => (
              <SwiperSlide key={space.id} className="about-space-slide">
                <div className="about-space-card">
                  <img
                    src={space.img}
                    alt={space.title}
                    className="about-space-img"
                    loading="lazy"
                  />
                  <div className="about-space-overlay">
                    <span className="about-space-subtitle">{space.subtitle}</span>
                    <h3 className="about-space-heading">{space.title}</h3>
                    <p className="about-space-card-desc">{space.desc}</p>
                  </div>
                </div>
              </SwiperSlide>
            ))}
          </Swiper>
        </div>

        {/* Minimalist Bottom Controls matching GallerySection */}
        <div className="about-spaces-controls">
          <button
            type="button"
            className="about-spaces-nav-btn prev"
            onClick={handlePrevSpace}
            aria-label="Không gian trước"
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

          <div className="about-spaces-counter">
            <span className="about-spaces-counter-curr">{activeSpaceIndex}</span>
            <span className="about-spaces-counter-sep">/</span>
            <span className="about-spaces-counter-total">{RESORT_SPACES.length}</span>
          </div>

          <button
            type="button"
            className="about-spaces-nav-btn next"
            onClick={handleNextSpace}
            aria-label="Không gian tiếp theo"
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

      {/* 4. Luxury & Convenience / Hall Lounge Section */}
      <section className="about-lounge-section">
        <div className="container">
          <div className="about-lounge-grid">
            {/* Left text */}
            <div className="about-lounge-content">
              <span className="section-subtitle">{content.loungeEyebrow || 'TIỆN ÍCH & DỊCH VỤ ĐẶC QUYỀN'}</span>
              <h2 className="section-title">
                {content.loungeTitle || 'NƠI KẾT NỐI GIỮA SANG TRỌNG VÀ TIỆN NGHI'}
              </h2>
              <p className="section-desc">
                {content.loungeDescription ||
                  'Chúng tôi cung cấp hệ thống phòng hội nghị, sảnh tiệc và phòng chờ cao cấp đáp ứng hoàn hảo mọi nhu cầu tổ chức sự kiện, hội thảo chuyên nghiệp cũng như những buổi tiệc thân mật đáng nhớ của quý khách.'}
              </p>

              <div className="lounge-checklist">
                <div className="lounge-check-item">
                  <div className="lounge-check-icon">
                    <FaCheck/>
                  </div>
                  <div>
                    <h4>Khu Vực Tổ Chức Sự Kiện & Hội Nghị</h4>
                    <p>Không gian rộng rãi, trang bị âm thanh ánh sáng hiện đại cùng đội ngũ hỗ trợ sự kiện chuyên nghiệp.</p>
                  </div>
                </div>

                <div className="lounge-check-item">
                  <div className="lounge-check-icon">
                    <FaCheck/>
                  </div>
                  <div>
                    <h4>Nhà Hàng Ẩm Thực Tinh Hoa</h4>
                    <p>Thực đơn đa dạng kết hợp giữa sản vật địa phương tươi ngon và phong cách ẩm thực Á - Âu đương đại.</p>
                  </div>
                </div>
              </div>

              <button
                className="btn-resort-gold"
                onClick={onNavigateHome}
                type="button"
              >
                <span>Khám phá ngay</span>
                <FaArrowRight/>
              </button>
            </div>

            {/* Right: Hall Image with Floating Avatar Badge */}
            <div className="about-lounge-media">
              <div className="lounge-image-wrap">
                <img
                  src={content.loungeImageUrl || '/images/about_lounge_hall.jpg'}
                  alt="Không gian phòng chờ và hội nghị sang trọng"
                  loading="lazy"
                />
                <div className="floating-enjoy-badge">
                  <div className="enjoy-title">Enjoy together</div>
                  <div className="enjoy-sub">Our Services</div>
                  <div className="enjoy-avatars">
                    <span className="avatar-circle av-1">👩</span>
                    <span className="avatar-circle av-2">👨</span>
                    <span className="avatar-circle av-3">👱‍♀️</span>
                    <span className="avatar-circle av-4">👨‍💼</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Statistics Counter Bar - Deep Forest Green Luxury Contrast */}
      <section className="about-stats-counter-section">
        <div className="container">
          <div className="about-stats-counter-grid">
            {STATS_ITEMS.map((st, i) => (
              <div className="counter-item" key={i}>
                <div className="counter-num-wrap">
                  <span className="counter-number">{st.num}</span>
                  <span className="counter-suffix">{st.suffix}</span>
                </div>
                <div className="counter-label">{st.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. FAQ Section */}
      <section className="about-faq-section">
        <div className="container">
          <div className="about-faq-grid">
            {/* Left: Concierge / Lobby Portrait Image */}
            <div className="about-faq-media">
              <div className="faq-portrait-wrap">
                <img
                  src={content.faqImageUrl || '/images/about_lobby_staff.jpg'}
                  alt="Nhân viên lễ tân chào đón quý khách"
                  loading="lazy"
                />
              </div>
            </div>

            {/* Right: Accordion */}
            <div className="about-faq-content">
              <span className="section-subtitle">HỎI ĐÁP THƯỜNG GẶP</span>
              <h2 className="section-title">
                GIẢI ĐÁP CÁC THẮC MẮC CỦA QUÝ KHÁCH
              </h2>

              <div className="faq-accordion-list">
                {FAQ_ITEMS.map((item, idx) => {
                  const isOpen = openFaq === idx
                  return (
                    <div
                      key={idx}
                      className={`faq-accordion-item ${isOpen ? 'active' : ''}`}
                    >
                      <button
                        className="faq-question-btn"
                        onClick={() => toggleFaq(idx)}
                        type="button"
                        aria-expanded={isOpen}
                      >
                        <span className="faq-question-text">{item.q}</span>
                        <span className="faq-toggle-icon">
                          {isOpen ? <FaMinus/> : <FaPlus/>}
                        </span>
                      </button>
                      <div className={`faq-answer-collapse ${isOpen ? 'open' : ''}`}>
                        <div className="faq-answer-inner">
                          <p>{item.a}</p>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Service Experience Highlight */}
      <section className="about-services-highlight-section">
        <div className="container">
          <div className="services-highlight-grid">
            {/* Left: Section Header & CTA */}
            <div className="services-highlight-info">
              <span className="section-subtitle">{content.servicesEyebrow || 'TẬN HƯỞNG TRẢI NGHIỆM'}</span>
              <h2 className="section-title">
                {content.servicesTitle || 'DỊCH VỤ ĐẲNG CẤP TẠI ARECA RESORT'}
              </h2>
              <p className="section-desc">
                {content.servicesDescription ||
                  'Chúng tôi mang đến những chuẩn mực phục vụ tận tâm, tinh tế với hệ thống tiện ích hàng đầu nhằm kiến tạo kỳ nghỉ dưỡng trọn vẹn và an yên nhất cho quý khách.'}
              </p>
              <button
                className="btn-resort-gold"
                onClick={onNavigateHome}
                type="button"
              >
                <span>Xem tất cả tiện ích</span>
                <FaArrowRight/>
              </button>
            </div>

            {/* Right: 3 Service Cards */}
            <div className="services-highlight-cards">
              <div className="service-outline-card">
                <div className="service-card-icon">
                  <FaUtensils/>
                </div>
                <h3 className="service-card-title">Nhà Hàng Ẩm Thực</h3>
                <p className="service-card-desc">
                  Thưởng thức các món ngon hảo hạng được chế biến từ những nguyên liệu đặc sản tươi ngon nhất Ninh Bình.
                </p>
                <a href="#services" className="service-card-link" onClick={onNavigateHome}>
                  Khám phá thêm &rsaquo;
                </a>
              </div>

              <div className="service-outline-card">
                <div className="service-card-icon">
                  <FaConciergeBell/>
                </div>
                <h3 className="service-card-title">Dịch Vụ Phòng Chu Đáo</h3>
                <p className="service-card-desc">
                  Phục vụ ẩm thực và đồ uống tận phòng 24/7, mang lại sự riêng tư và tiện nghi tuyệt đối cho kỳ nghỉ.
                </p>
                <a href="#services" className="service-card-link" onClick={onNavigateHome}>
                  Khám phá thêm &rsaquo;
                </a>
              </div>

              <div className="service-outline-card">
                <div className="service-card-icon">
                  <FaSwimmingPool/>
                </div>
                <h3 className="service-card-title">Hồ Bơi Vô Cực</h3>
                <p className="service-card-desc">
                  Đắm mình trong làn nước mát lành với tầm nhìn khoáng đạt ôm trọn mây trời và núi non hùng vĩ.
                </p>
                <a href="#services" className="service-card-link" onClick={onNavigateHome}>
                  Khám phá thêm &rsaquo;
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 8. News & Blog Section */}
      <section className="about-news-section">
        <div className="container">
          <div className="about-news-top-bar">
            <div>
              <span className="section-subtitle">GÓC CHIA SẺ & BẢN TIN</span>
              <h2 className="section-title">TIN TỨC VÀ CẨM NANG NGHỈ DƯỠNG</h2>
            </div>
            <Link className="btn-resort-gold" to="/news">
              <span>Xem tất cả tin tức</span>
              <FaArrowRight/>
            </Link>
          </div>

          <div className="about-news-grid">
            {displayedNews.map((item, idx) => (
              <div className="about-news-card" key={item.id || idx}>
                <div className="news-card-thumb">
                  <img src={item.img} alt={item.title} loading="lazy"/>
                  <div className="news-card-date">
                    <FaCalendarAlt/>
                    <span>{item.date}</span>
                  </div>
                </div>
                <div className="news-card-body">
                  <h3 className="news-card-title">{item.title}</h3>
                  <p className="news-card-desc">{item.desc}</p>
                  <Link to={`/news/${item.id}`} className="news-card-link">
                    Đọc tiếp &rsaquo;
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Video Modal Preview */}
      {isVideoModalOpen && (
        <div
          className="about-video-modal"
          onClick={() => setIsVideoModalOpen(false)}
        >
          <div
            className="about-video-modal-inner"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="about-video-modal-close"
              onClick={() => setIsVideoModalOpen(false)}
              aria-label="Đóng video"
            >
              <FaTimes/>
            </button>
            <div className="about-video-placeholder">
              <img
                src="/images/rooms_section_bg.jpg"
                alt="Areca Resort Ninh Binh"
              />
              <div className="about-video-placeholder-overlay">
                <FaPlay className="about-video-big-icon"/>
                <h3>ARECA RESORT · HOA LƯ, NINH BÌNH</h3>
                <p>Khám phá toàn cảnh thiên nhiên và phong cách kiến trúc bản địa đặc sắc.</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
