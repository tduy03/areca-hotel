import { FaWifi, FaConciergeBell, FaUtensils, FaCar, FaAngleRight } from 'react-icons/fa'

const features = [
  { icon: <FaWifi/>, title: 'WiFi Tốc Độ Cao', desc: 'Miễn phí toàn bộ khuôn viên khách sạn' },
  { icon: <FaConciergeBell/>, title: 'Phục Vụ 24/7', desc: 'Đội ngũ tận tâm luôn sẵn sàng hỗ trợ' },
  { icon: <FaUtensils/>, title: 'Nhà Hàng 5 Sao', desc: 'Ẩm thực đa dạng từ Việt Nam đến quốc tế' },
  { icon: <FaCar/>, title: 'Đưa Đón Sân Bay', desc: 'Dịch vụ chuyên nghiệp tiện lợi' }
]

export default function AboutSection() {
  return (
    <section className="about-section" id="about">
      <div className="container">
        <div className="about-grid">
          {/* Images */}
          <div className="about-images">
            <div className="about-img-main">
              <img src="/images/hotel_about.jpg" alt="Areca Resort"/>
            </div>
            <div className="about-img-secondary">
              <img src="/images/room_luxury.jpg" alt="Hotel Room"/>
            </div>
            <div className="exp-badge">
              <div className="exp-badge-inner">
                <span className="exp-num">20</span>
                <span className="exp-text">Năm KN</span>
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="about-content">
            <span className="section-subtitle">Đẳng cấp và sang trọng</span>
            <h2 className="section-title">
              Chất Lượng Dịch Vụ &<br/>Tiện Nghi Đẳng Cấp
            </h2>
            <p className="about-desc">
              Areca Resort tự hào là điểm đến nghỉ dưỡng hàng đầu tại Việt Nam với hơn 20 năm
              kinh nghiệm phục vụ hàng nghìn lượt khách trong và ngoài nước. Chúng tôi cam kết
              mang đến trải nghiệm hoàn hảo nhất cho mỗi vị khách.
            </p>
            <div className="about-features">
              {features.map((f, i) => (
                <div className="feature-item" key={i}>
                  <div className="feature-icon">{f.icon}</div>
                  <div className="feature-text">
                    <h4>{f.title}</h4>
                    <p>{f.desc}</p>
                  </div>
                </div>
              ))}
            </div>
            <a href="#rooms" className="btn-primary" onClick={e => { e.preventDefault(); document.querySelector('#rooms')?.scrollIntoView({ behavior: 'smooth' }) }}>
              Khám phá thêm <FaAngleRight/>
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
