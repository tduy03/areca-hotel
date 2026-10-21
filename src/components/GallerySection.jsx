import { useState } from 'react'
import { FaExpandAlt } from 'react-icons/fa'

const galleryItems = [
  { id: 1, src: '/images/hotel_pool.jpg', alt: 'Bể bơi ngoài trời', label: 'Bể bơi ngoài trời', wide: true },
  { id: 2, src: '/images/room_superior.jpg', alt: 'Phòng Superior', label: 'Phòng Superior' },
  { id: 3, src: '/images/room_luxury.jpg', alt: 'Phòng Deluxe', label: 'Phòng Deluxe' },
  { id: 4, src: '/images/hotel_about.jpg', alt: 'Kiến trúc', label: 'Kiến trúc khách sạn', tall: true },
  { id: 5, src: '/images/room_suite.jpg', alt: 'Phòng Suite', label: 'Phòng Suite' }
]

export default function GallerySection() {
  const [lightbox, setLightbox] = useState(null)

  return (
    <section className="gallery-section" id="gallery">
      <div className="container">
        <div className="section-header">
          <span className="section-subtitle">Uy tín và tin cậy</span>
          <h2 className="section-title">Thư Viện Khách Sạn</h2>
        </div>

        <div className="gallery-grid">
          {galleryItems.map(item => (
            <div
              key={item.id}
              className={`gallery-item ${item.wide ? 'wide' : ''} ${item.tall ? 'tall' : ''}`}
              onClick={() => setLightbox(item)}
            >
              <img src={item.src} alt={item.alt}/>
              <div className="gallery-overlay">
                <div className="gallery-info">
                  <h3>{item.label}</h3>
                  <span><FaExpandAlt/> Xem lớn</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Lightbox */}
      {lightbox && (
        <div
          className="lightbox"
          onClick={() => setLightbox(null)}
        >
          <div className="lightbox-inner" onClick={e => e.stopPropagation()}>
            <button className="lightbox-close" onClick={() => setLightbox(null)}>×</button>
            <img src={lightbox.src} alt={lightbox.alt}/>
            <p>{lightbox.label}</p>
          </div>
        </div>
      )}
    </section>
  )
}
