import { useState } from 'react'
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
  FaHotel
} from 'react-icons/fa'

export default function AboutPage({ onNavigateHome }) {
  // Accordion open/close state for FAQ
  const [openFaq, setOpenFaq] = useState(0) // Default item 0 is open, matching design

  const toggleFaq = (index) => {
    setOpenFaq(openFaq === index ? -1 : index)
  }

  const FAQ_ITEMS = [
    {
      q: '01. Giờ nhận phòng và trả phòng tại khách sạn là mấy giờ?',
      a: 'Giờ nhận phòng tiêu chuẩn là từ 14:00 chiều và trả phòng trước 12:00 trưa hôm sau. Quý khách có nhu cầu nhận phòng sớm hoặc trả phòng muộn vui lòng liên hệ trước với bộ phận lễ tân để được hỗ trợ tốt nhất tùy theo tình trạng phòng trống thực tế.'
    },
    {
      q: '02. Khách sạn có dịch vụ đưa đón sân bay không?',
      a: 'Có, khách sạn cung cấp dịch vụ xe đưa đón cao cấp từ các sân bay lân cận và ga tàu về tận resort. Quý khách vui lòng thông báo lịch trình bay trước tối thiểu 24 giờ để chúng tôi sắp xếp chu đáo.'
    },
    {
      q: '03. Khách sạn có các tiện ích và loại phòng nào?',
      a: 'Chúng tôi sở hữu đa dạng các hạng phòng từ Superior, Deluxe đến Grand Suite hoàng gia. Tiện ích nghỉ dưỡng bao gồm bể bơi ngoài trời vô cực, khu spa trị liệu, trung tâm thể thao, phòng hội nghị và nhà hàng ẩm thực 5 sao.'
    },
    {
      q: '04. Khách sạn có cung cấp dịch vụ tour du lịch khám phá tham quan không?',
      a: 'Chúng tôi có bộ phận dịch vụ khách hàng chuyên tư vấn và tổ chức các tour du lịch trọn gói tham quan danh thắng Ninh Bình như Tràng An, Tam Cốc - Bích Động, Hang Múa và Cố đô Hoa Lư với hướng dẫn viên chuyên nghiệp.'
    }
  ]

  const STATS_ITEMS = [
    { num: '33', suffix: '+', label: 'Phòng nghỉ cao cấp' },
    { num: '60', suffix: '+', label: 'Nhân viên chuyên nghiệp' },
    { num: '168', suffix: '+', label: 'Đánh giá 5 sao' },
    { num: '385', suffix: '+', label: 'Khách hàng hài lòng' }
  ]

  const BLOG_ITEMS = [
    {
      img: '/images/hotel_about.jpg',
      date: '15/09/2026',
      title: 'Khởi Động Kế Hoạch Nghỉ Dưỡng Mùa Hè Cùng Gia Đình',
      desc: 'Kinh nghiệm lựa chọn hạng phòng phù hợp và tận hưởng trọn vẹn các tiện ích thư giãn cho cả gia đình tại resort.'
    },
    {
      img: '/images/room_luxury.jpg',
      date: '12/09/2026',
      title: 'Khám Phá Ẩm Thực Tinh Hoa Tại Nhà Hàng Khách Sạn',
      desc: 'Thưởng thức các món ăn độc đáo giao thoa giữa hương vị truyền thống cố đô và ẩm thực phương Tây cao cấp.'
    },
    {
      img: '/images/room_suite.jpg',
      date: '08/09/2026',
      title: 'Top 5 Hoạt Động Thư Giãn Không Thể Bỏ Lỡ Khi Nghỉ Dưỡng',
      desc: 'Những góc check-in tuyệt đẹp, trải nghiệm trà chiều bên hồ bơi và liệu trình spa trẻ hóa cơ thể.'
    }
  ]

  return (
    <div className="about-page">
      {/* 1. Page Title Hero Banner */}
      <section className="page-hero-banner">
        <div
          className="page-hero-bg"
          style={{ backgroundImage: "url('/images/about_hero_banner.jpg')" }}
        />
        <div className="page-hero-overlay"/>
        <div className="container page-hero-content">
          <h1 className="page-hero-title">Giới Thiệu</h1>
          <div className="page-breadcrumb">
            <button
              className="breadcrumb-link"
              onClick={onNavigateHome}
              type="button"
            >
              Trang chủ
            </button>
            <span className="breadcrumb-separator">&rsaquo;</span>
            <span className="breadcrumb-current">Giới thiệu</span>
          </div>
        </div>
      </section>

      {/* 2. Welcome & About Section (White background) */}
      <section className="about-intro-section">
        <div className="container">
          <div className="about-intro-grid">
            {/* Left: Composite Photos */}
            <div className="about-photos-composite">
              <div className="photo-item photo-top">
                <img
                  src="/images/about_pool_relax.jpg"
                  alt="Khách thư giãn bên hồ bơi"
                />
              </div>
              <div className="photo-badge-top">
                <div className="badge-crest-icon">
                  <FaHotel/>
                </div>
              </div>

              <div className="photo-item photo-bottom">
                <img
                  src="/images/room_superior.jpg"
                  alt="Phòng nghỉ phong cách gỗ ấm áp"
                />
              </div>

              <a
                href="#video-modal"
                className="photo-badge-video"
                onClick={(e) => {
                  e.preventDefault()
                  alert('Video giới thiệu toàn cảnh Areca Resort')
                }}
              >
                <div className="video-play-btn">
                  <FaPlay/>
                </div>
                <span>Xem video giới thiệu</span>
              </a>
            </div>

            {/* Right: Text & Features */}
            <div className="about-intro-content">
              <span className="section-subtitle">Đẳng cấp & sang trọng</span>
              <h2 className="section-title">
                CHÀO MỪNG ĐẾN KHÁCH SẠN ARECA RESORT
              </h2>
              <p className="section-desc">
                Tọa lạc tại vị trí đắc địa giữa lòng thiên nhiên non nước Ninh Bình,
                Areca Resort mang đến cho quý khách trải nghiệm nghỉ dưỡng 5 sao chuẩn mực quốc tế.
                Nơi đây là điểm giao thoa hoàn hảo giữa nét kiến trúc thanh lịch và không gian bình yên tuyệt đối.
              </p>

              <div className="about-features-2x2">
                <div className="feature-item">
                  <div className="feature-check">
                    <FaCheck/>
                  </div>
                  <div className="feature-text">
                    <h4>Trải nghiệm sang trọng</h4>
                    <p>Không gian nghỉ dưỡng đẳng cấp với tầm nhìn tuyệt đẹp và không khí trong lành.</p>
                  </div>
                </div>

                <div className="feature-item">
                  <div className="feature-check">
                    <FaCheck/>
                  </div>
                  <div className="feature-text">
                    <h4>Dịch vụ chuyên nghiệp</h4>
                    <p>Đội ngũ nhân viên tận tình, chu đáo luôn sẵn sàng phục vụ 24/7 với nụ cười thân thiện.</p>
                  </div>
                </div>

                <div className="feature-item">
                  <div className="feature-check">
                    <FaCheck/>
                  </div>
                  <div className="feature-text">
                    <h4>Vị trí đắc địa</h4>
                    <p>Tọa lạc tại trung tâm du lịch, thuận tiện di chuyển và tham quan các danh lam thắng cảnh.</p>
                  </div>
                </div>

                <div className="feature-item">
                  <div className="feature-check">
                    <FaCheck/>
                  </div>
                  <div className="feature-text">
                    <h4>Tiện nghi đa dạng</h4>
                    <p>Đầy đủ tiện ích từ hồ bơi vô cực, spa trị liệu đến nhà hàng ẩm thực phong phú.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Luxury & Convenience / Hall Lounge Section (Beige background) */}
      <section className="about-lounge-section">
        <div className="container">
          <div className="about-lounge-grid">
            {/* Left text */}
            <div className="about-lounge-content">
              <span className="section-subtitle">Tiện ích & Dịch vụ</span>
              <h2 className="section-title">
                NƠI KẾT NỐI GIỮA SANG TRỌNG VÀ TIỆN NGHI
              </h2>
              <p className="section-desc">
                Chúng tôi cung cấp hệ thống phòng hội nghị, sảnh tiệc và phòng chờ cao cấp
                đáp ứng hoàn hảo mọi nhu cầu tổ chức sự kiện, hội thảo chuyên nghiệp cũng như
                những buổi tiệc thân mật đáng nhớ.
              </p>

              <div className="lounge-checklist">
                <div className="lounge-check-item">
                  <div className="lounge-check-icon">
                    <FaCheck/>
                  </div>
                  <div>
                    <h4>Khu Vực Tổ Chức Cưới Và Hội Nghị</h4>
                    <p>Không gian rộng rãi, trang hoàng lộng lẫy và hỗ trợ tổ chức sự kiện chuyên nghiệp.</p>
                  </div>
                </div>

                <div className="lounge-check-item">
                  <div className="lounge-check-icon">
                    <FaCheck/>
                  </div>
                  <div>
                    <h4>Nhà Hàng Sang Trọng</h4>
                    <p>Ẩm thực tinh hoa Á - Âu được chế biến bởi các đầu bếp hàng đầu thế giới.</p>
                  </div>
                </div>
              </div>

              <button
                className="btn-teal"
                onClick={onNavigateHome}
                type="button"
              >
                <span>Khám phá</span>
                <FaArrowRight/>
              </button>
            </div>

            {/* Right: Hall Image with Floating Avatar Badge */}
            <div className="about-lounge-media">
              <div className="lounge-image-wrap">
                <img
                  src="/images/about_lounge_hall.jpg"
                  alt="Không gian phòng chờ và hội nghị sang trọng"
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

      {/* 4. FAQ Section (White background) */}
      <section className="about-faq-section">
        <div className="container">
          <div className="about-faq-grid">
            {/* Left: Concierge / Lobby Portrait Image */}
            <div className="about-faq-media">
              <div className="faq-portrait-wrap">
                <img
                  src="/images/about_lobby_staff.jpg"
                  alt="Nhân viên lễ tân chào đón quý khách"
                />
              </div>
            </div>

            {/* Right: Accordion */}
            <div className="about-faq-content">
              <span className="section-subtitle">Hỏi đáp</span>
              <h2 className="section-title">
                CÁC CÂU HỎI VÀ TRẢ LỜI THƯỜNG GẶP Ở KHÁCH SẠN CHÚNG TÔI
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

      {/* 5. Statistics Counter Bar (Beige background) */}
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

      {/* 6. Service Experience Highlight (White background) */}
      <section className="about-services-highlight-section">
        <div className="container">
          <div className="services-highlight-grid">
            {/* Left: Section Header & CTA */}
            <div className="services-highlight-info">
              <span className="section-subtitle">Tận hưởng trải nghiệm</span>
              <h2 className="section-title">
                TRẢI NGHIỆM VỚI DỊCH VỤ ĐẲNG CẤP TẠI ARECA RESORT
              </h2>
              <p className="section-desc">
                Chúng tôi mang đến những chuẩn mực phục vụ tận tâm, tinh tế với hệ thống
                tiện ích hàng đầu nhằm kiến tạo kỳ nghỉ hoàn hảo và trọn vẹn nhất cho bạn.
              </p>
              <button
                className="btn-teal"
                onClick={onNavigateHome}
                type="button"
              >
                <span>Xem thêm</span>
                <FaArrowRight/>
              </button>
            </div>

            {/* Right: 3 Service Cards in a row */}
            <div className="services-highlight-cards">
              <div className="service-outline-card">
                <div className="service-card-icon">
                  <FaUtensils/>
                </div>
                <h3 className="service-card-title">Nhà hàng 5 sao</h3>
                <p className="service-card-desc">
                  Thưởng thức các món ăn hảo hạng được chế biến từ nguyên liệu tươi ngon nhất cố đô.
                </p>
                <a href="#services" className="service-card-link" onClick={onNavigateHome}>
                  Khám phá &rsaquo;
                </a>
              </div>

              <div className="service-outline-card">
                <div className="service-card-icon">
                  <FaConciergeBell/>
                </div>
                <h3 className="service-card-title">Dịch vụ Phòng</h3>
                <p className="service-card-desc">
                  Phục vụ ẩm thực tận phòng chu đáo 24/7, mang lại sự riêng tư và tiện nghi tuyệt đối.
                </p>
                <a href="#services" className="service-card-link" onClick={onNavigateHome}>
                  Khám phá &rsaquo;
                </a>
              </div>

              <div className="service-outline-card">
                <div className="service-card-icon">
                  <FaSwimmingPool/>
                </div>
                <h3 className="service-card-title">Bể bơi ngoài trời</h3>
                <p className="service-card-desc">
                  Đắm mình trong làn nước xanh biếc với tầm nhìn khoáng đạt ôm trọn mây trời non nước.
                </p>
                <a href="#services" className="service-card-link" onClick={onNavigateHome}>
                  Khám phá &rsaquo;
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. News & Blog Section (Beige background) */}
      <section className="about-news-section">
        <div className="container">
          <div className="about-news-top-bar">
            <div>
              <span className="section-subtitle">Tin tức & Blog</span>
              <h2 className="section-title">TIN TỨC VÀ SỰ KIỆN MỚI NHẤT</h2>
            </div>
            <button
              className="btn-teal"
              onClick={onNavigateHome}
              type="button"
            >
              <span>Xem tất cả</span>
              <FaArrowRight/>
            </button>
          </div>

          <div className="about-news-grid">
            {BLOG_ITEMS.map((item, idx) => (
              <div className="about-news-card" key={idx}>
                <div className="news-card-thumb">
                  <img src={item.img} alt={item.title}/>
                  <div className="news-card-date">
                    <FaCalendarAlt/>
                    <span>{item.date}</span>
                  </div>
                </div>
                <div className="news-card-body">
                  <h3 className="news-card-title">{item.title}</h3>
                  <p className="news-card-desc">{item.desc}</p>
                  <a
                    href="#blog"
                    className="news-card-link"
                    onClick={onNavigateHome}
                  >
                    Đọc thêm &rsaquo;
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
