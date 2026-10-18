import { FaUtensils, FaConciergeBell, FaSwimmingPool, FaSpa, FaChalkboardTeacher, FaDumbbell } from 'react-icons/fa'

const services = [
  {
    num: '01',
    icon: <FaUtensils/>,
    title: 'Nhà Hàng 5 Sao',
    desc: 'Thưởng thức ẩm thực tinh tế và đa dạng tại nhà hàng sang trọng của chúng tôi với đầu bếp hàng đầu.'
  },
  {
    num: '02',
    icon: <FaConciergeBell/>,
    title: 'Dịch Vụ Phòng',
    desc: 'Đội ngũ phục vụ chu đáo, tận tâm, sẵn lòng phục vụ quý khách mọi lúc 24/7 không kể ngày đêm.'
  },
  {
    num: '03',
    icon: <FaSwimmingPool/>,
    title: 'Bể Bơi Ngoài Trời',
    desc: 'Thư giãn và tận hưởng không gian xanh mát tại hồ bơi ngoài trời tiện nghi với tầm nhìn tuyệt đẹp.'
  },
  {
    num: '04',
    icon: <FaSpa/>,
    title: 'SPA & Wellness',
    desc: 'Cung cấp các liệu pháp spa chất lượng cao và chăm sóc sức khỏe toàn diện với các chuyên gia hàng đầu.'
  },
  {
    num: '05',
    icon: <FaChalkboardTeacher/>,
    title: 'Phòng Hội Nghị',
    desc: 'Không gian chu đáo, tiện nghi và lý tưởng cho các sự kiện quy mô nhỏ đến lớn với trang thiết bị hiện đại.'
  },
  {
    num: '06',
    icon: <FaDumbbell/>,
    title: 'Gym & Fitness',
    desc: 'Phòng tập gym hiện đại với trang thiết bị đầy đủ, giúp bạn duy trì sức khỏe trong suốt kỳ nghỉ.'
  }
]

export default function ServicesSection() {
  return (
    <section className="services-section" id="services">
      <div className="container">
        <div className="section-header">
          <span className="section-subtitle">Tận tâm chuyên nghiệp</span>
          <h2 className="section-title">Dịch Vụ Đẳng Cấp & Tiện Ích</h2>
        </div>
        <div className="services-grid">
          {services.map((s, i) => (
            <div className="service-card" key={i}>
              <span className="service-num">{s.num}</span>
              <div className="service-icon">{s.icon}</div>
              <h3 className="service-title">{s.title}</h3>
              <p className="service-desc">{s.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
