import {
  FaUtensils,
  FaConciergeBell,
  FaSwimmingPool,
  FaSpa,
  FaGlassCheers,
  FaShuttleVan,
  FaCompass,
  FaUserTie,
  FaArrowRight
} from 'react-icons/fa'
import { useEffect, useState } from 'react'
import axios from 'axios'

export default function ServicesPage({ onNavigateHome }) {
  const [configuredServices, setConfiguredServices] = useState([])
  useEffect(() => {
    axios
      .get('/api/public/services')
      .then((r) => setConfiguredServices(r.data.data || []))
      .catch(() => {})
  }, [])
  const SERVICES_LIST = [
    {
      num: '01',
      title: 'Nhà hàng 5 sao',
      desc: 'Thưởng thức ẩm thực tinh tế và đa dạng tại nhà hàng sang trọng của chúng tôi.',
      icon: <FaUtensils/>
    },
    {
      num: '02',
      title: 'Dịch Vụ Phòng',
      desc: 'Đội ngũ phục vụ chu đáo, tận tâm, sẵn lòng phục vụ quý khách mọi lúc 24/7',
      icon: <FaConciergeBell/>
    },
    {
      num: '03',
      title: 'Bể bơi ngoài trời',
      desc: 'Thư giãn và tận hưởng không gian xanh mát tại hồ bơi ngoài trời tiện nghi.',
      icon: <FaSwimmingPool/>
    },
    {
      num: '04',
      title: 'SPA & Wellness',
      desc: 'Cung cấp các liệu pháp spa chất lượng cao và chăm sóc sức khỏe toàn diện.',
      icon: <FaSpa/>
    },
    {
      num: '05',
      title: 'Phòng Hội Nghị',
      desc: 'Không gian chu đáo, tiện nghi và lý tưởng cho các sự kiện quy mô nhỏ đến lớn.',
      icon: <FaGlassCheers/>
    },
    {
      num: '06',
      title: 'Đưa đón',
      desc: 'Quý khách sẽ được chúng tôi sắp xếp xe đưa đón chuyên nghiệp và tận tâm',
      icon: <FaShuttleVan/>
    },
    {
      num: '07',
      title: 'Tour Du Lịch',
      desc: 'Areca Resort tự hào tổ chức các tour du lịch địa phương độc đáo và hấp dẫn',
      icon: <FaCompass/>
    },
    {
      num: '08',
      title: 'Lễ Tân 24/7',
      desc: 'Đội ngũ lễ tân tận tâm và chuyên nghiệp sẵn lòng hỗ trợ quý khách hàng 24/7',
      icon: <FaUserTie/>
    }
  ]

  return (
    <div className="services-page">
      {/* 1. Page Title Hero Banner */}
      <section className="page-hero-banner">
        <div
          className="page-hero-bg"
          style={{ backgroundImage: "url('/images/about_hero_banner.jpg')" }}
        />
        <div className="page-hero-overlay"/>
        <div className="container page-hero-content">
          <h1 className="page-hero-title">Dịch Vụ</h1>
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

      {/* 2. Service Intro Section (White background) */}
      <section className="services-intro-section">
        <div className="container">
          <div className="services-intro-grid">
            {/* Left: Text Content */}
            <div className="services-intro-content">
              <span className="services-intro-subtitle">
                Trải Nghiệm Đẳng Cấp Tại Areca Resort
              </span>
              <h2 className="services-intro-title">
                ARECA RESORT MANG ĐẾN TRẢI NGHIỆM HOÀN HẢO
              </h2>
              <p className="services-intro-desc">
                Areca Resort là điểm đến lý tưởng cho mọi du khách, nơi kết hợp
                giữa không gian sang trọng, dịch vụ tận tâm và tiện nghi hiện
                đại. Tại đây, bạn sẽ được thưởng thức ẩm thực tinh tế, thư giãn
                tại spa cao cấp và trải nghiệm các dịch vụ tiện ích đa dạng để
                tạo nên một kỳ nghỉ đáng nhớ.
              </p>
              <button
                className="btn-teal"
                onClick={onNavigateHome}
                type="button"
              >
                <span>Khám phá</span>
                <FaArrowRight/>
              </button>
            </div>

            {/* Right: 2 Vertical Photos Side by Side */}
            <div className="services-intro-photos">
              <div className="service-photo-col col-1">
                <img
                  src="/images/services_spa_indoor.jpg"
                  alt="Không gian thư giãn spa cao cấp"
                />
              </div>
              <div className="service-photo-col col-2">
                <img
                  src="/images/services_pool_hat.jpg"
                  alt="Thư giãn bên hồ bơi ngoài trời"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Services Grid Section (Beige background) */}
      <section className="services-grid-section">
        <div className="container">
          <div className="services-grid-header">
            <span className="section-subtitle">Tận tâm chuyên nghiệp</span>
            <h2 className="section-title">DỊCH VỤ ĐẲNG CẤP VÀ TIỆN ÍCH</h2>
          </div>

          <div className="services-cards-8-grid">
            {(configuredServices.length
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
                        width: 34,
                        height: 34,
                        objectFit: 'cover',
                        borderRadius: 4
                      }}
                    />
                    )
                  : (
                    <FaConciergeBell/>
                    )
              }))
              : SERVICES_LIST
            ).map((item) => (
              <div className="service-feature-card" key={item.id || item.num}>
                <div className="service-card-num">{item.num}</div>
                <h3 className="service-feature-title">{item.title}</h3>
                <p className="service-feature-desc">{item.desc}</p>
                <div className="service-feature-icon-bottom">{item.icon}</div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
