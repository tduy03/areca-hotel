import { useEffect, useState } from 'react'
import axios from 'axios'

const SERVICES = [
  {
    id: 'spa',
    title: 'CHỈ QUÁN SPA',
    desc: 'Một ốc đảo tĩnh lặng được lấy cảm hứng từ trí tuệ Việt Nam cổ truyền. Dựa trên chánh niệm và các liệu pháp truyền thống, Chỉ Quán mời gọi du khách chậm lại, giải tỏa căng thẳng và khôi phục sự cân bằng sâu bên trong - thân, tâm và trí.',
    image: '/images/services/service_spa.jpg',
    isFeatured: false
  },
  {
    id: 'teahouse',
    title: 'TEA HOUSE',
    desc: 'Đắm mình trong tĩnh lặng của nghệ thuật trà đạo Việt Nam cổ truyền, giữa khung cảnh đồng vàng và núi đá vôi hùng vĩ. Từ những nghi thức pha trà thiền định đến các buổi trà đạo thân mật được dẫn dắt bởi đội ngũ nghệ nhân tại khu nghỉ, mỗi tách trà là một lời mời gọi bạn chậm lại, lắng lòng và kết nối sâu sắc hơn với thiên nhiên.',
    image: '/images/services/service_teahouse.jpg',
    isFeatured: true
  },
  {
    id: 'poolside',
    title: 'POOLSIDE',
    desc: 'Dù buổi bình minh ló rạng hay chiều đón hoàng hôn buông, tại Poolside, mỗi phút giây đều khơi gợi cảm giác bình yên, nơi bạn tự thưởng cho mình một buổi chiều thư thả, nhâm nhi những món ăn vặt cùng thức uống ưa thích bên hồ bơi tuyệt sắc của chúng tôi.',
    image: '/images/services/service_poolside.jpg',
    isFeatured: false
  }
]

export default function ServicesSection() {
  const [content, setContent] = useState<any>({})
  useEffect(() => {
    axios.get('/api/public/site-contents/home')
      .then((response) => setContent(JSON.parse(response.data?.data || '{}')))
      .catch(() => {})
  }, [])
  const services = Array.isArray(content.energyServices) && content.energyServices.length
    ? content.energyServices
    : SERVICES
  return (
    <section className="services-section" id="services">
      {/* 1. Elegant Centered Title */}
      <div className="services-header">
        <h2 className="services-main-title">{content.energyTitle || 'TÁI TẠO NĂNG LƯỢNG'}</h2>
      </div>

      {/* 2. Three Full-Height Atmospheric Cards with Mirror Effect */}
      <div className="services-triptych">
        {services.map((item) => (
          <div
            key={item.id}
            className={`service-item-card ${item.isFeatured ? 'is-featured' : ''}`}
            tabIndex={0}
          >
            {/* Background Image */}
            <div className="service-media-wrap">
              <img
                src={item.image}
                alt={item.title}
                className="service-item-img"
                loading="lazy"
              />
              <div className="service-scrim-gradient"/>
            </div>

            {/* Specular Mirror Glare & Glass Reflection Effect */}
            <div className="mirror-shine"/>
            <div className="mirror-overlay"/>

            {/* Top Descriptive Content */}
            <div className="service-content-top">
              <p className="service-item-desc">{item.desc}</p>
            </div>

            {/* Vertical Title along the right edge */}
            <div className="service-vertical-wrap">
              <span className="service-vertical-title">{item.title}</span>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
