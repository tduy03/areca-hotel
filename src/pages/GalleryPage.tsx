import { useState, useRef, useEffect } from 'react'
import {
  FaExpandAlt, FaTimes, FaPlay, FaChevronLeft, FaChevronRight,
  FaImages, FaVideo, FaSearch, FaDownload, FaHeart, FaShare
} from 'react-icons/fa'
import axios from 'axios'

// ── Gallery data ────────────────────────────────────────────────────────────
const CATEGORY_LABELS = {
  ROOM: 'Phòng nghỉ',
  POOL: 'Hồ bơi',
  RESTAURANT: 'Nhà hàng',
  SPA: 'Spa & tiện ích',
  NATURE: 'Thiên nhiên',
  EVENT: 'Sự kiện',
  OTHER: 'Khác'
}

const CATEGORIES = ['Tất cả', ...Object.values(CATEGORY_LABELS)]

const GALLERY_SPANS = ['wide', '', '', 'tall', '', '', 'wide', '', '', '', '', 'tall']

const gallerySpan = (index) => GALLERY_SPANS[index % GALLERY_SPANS.length]

const displayFileName = (name) => String(name || '').replace(/\.[^/.]+$/, '')

const PHOTOS = [
  { id: 1, src: '/images/hotel_pool.jpg', alt: 'Hồ bơi ngoài trời', category: 'Hồ bơi', label: 'Hồ bơi vô cực ngoài trời', span: 'wide' },
  { id: 2, src: '/images/room_superior.jpg', alt: 'Phòng Superior', category: 'Phòng nghỉ', label: 'Phòng Superior Ocean View', span: '' },
  { id: 3, src: '/images/room_luxury.jpg', alt: 'Phòng Deluxe', category: 'Phòng nghỉ', label: 'Phòng Deluxe Garden View', span: '' },
  { id: 4, src: '/images/hotel_about.jpg', alt: 'Kiến trúc', category: 'Thiên nhiên', label: 'Kiến trúc mặt tiền resort', span: 'tall' },
  { id: 5, src: '/images/room_suite.jpg', alt: 'Phòng Suite', category: 'Phòng nghỉ', label: 'Phòng Suite Presidential', span: '' },
  { id: 6, src: '/images/service_spa.jpg', alt: 'Spa & Wellness', category: 'Spa & Tiện ích', label: 'Trung tâm Spa & Wellness', span: '' },
  { id: 7, src: '/images/service_restaurant.jpg', alt: 'Nhà hàng', category: 'Nhà hàng', label: 'Nhà hàng ẩm thực đỉnh cao', span: 'wide' },
  { id: 8, src: '/images/hotel_exterior.jpg', alt: 'Ngoại thất khách sạn', category: 'Thiên nhiên', label: 'Toàn cảnh resort từ trên cao', span: '' },
  { id: 9, src: '/images/service_pool.jpg', alt: 'Bể bơi trẻ em', category: 'Hồ bơi', label: 'Khu vui chơi hồ bơi trẻ em', span: '' },
  { id: 10, src: '/images/room_deluxe.jpg', alt: 'Phòng Deluxe', category: 'Phòng nghỉ', label: 'Phòng Deluxe với ban công', span: 'tall' },
  { id: 11, src: '/images/hotel_lobby.jpg', alt: 'Sảnh khách sạn', category: 'Spa & Tiện ích', label: 'Sảnh đón tiếp sang trọng', span: '' },
  { id: 12, src: '/images/service_gym.jpg', alt: 'Phòng gym', category: 'Spa & Tiện ích', label: 'Phòng gym hiện đại 24/7', span: '' }
]

const VIDEOS = [
  {
    id: 'v1',
    thumbnail: '/images/hotel_pool.jpg',
    title: 'Areca Resort – Trải nghiệm đẳng cấp 5 sao',
    duration: '3:42',
    description: 'Khám phá từng góc của resort sang trọng bậc nhất miền Trung',
    src: 'https://www.w3schools.com/html/mov_bbb.mp4'
  },
  {
    id: 'v2',
    thumbnail: '/images/hotel_about.jpg',
    title: 'Phòng nghỉ cao cấp – Không gian hoàn hảo',
    duration: '2:18',
    description: 'Tour 360° qua các hạng phòng Superior, Deluxe, Suite và Luxury',
    src: 'https://www.w3schools.com/html/mov_bbb.mp4'
  },
  {
    id: 'v3',
    thumbnail: '/images/service_spa.jpg',
    title: 'Spa & Wellness – Tái sinh tâm hồn',
    duration: '4:05',
    description: 'Liệu pháp thư giãn truyền thống kết hợp công nghệ hiện đại',
    src: 'https://www.w3schools.com/html/mov_bbb.mp4'
  },
  {
    id: 'v4',
    thumbnail: '/images/service_restaurant.jpg',
    title: 'Ẩm thực tinh tế – Hành trình vị giác',
    duration: '5:27',
    description: 'Nhà hàng với menu đa dạng từ đặc sản địa phương đến ẩm thực quốc tế',
    src: 'https://www.w3schools.com/html/mov_bbb.mp4'
  }
]

// ── Helper fallback image ────────────────────────────────────────────────────
function GalleryImg({ src, alt, className }: any) {
  const [errored, setErrored] = useState(false)
  const gradient = [
    'linear-gradient(135deg,#173D2D,#e8a700)',
    'linear-gradient(135deg,#0f291e,#f5c842)',
    'linear-gradient(135deg,#0A0807,#173D2D)',
    'linear-gradient(135deg,#e8a700,#173D2D)'
  ]
  const idx = ((src || '').length) % gradient.length
  return !src || errored
    ? (
      <div className={`img-placeholder ${className || ''}`} style={{ background: gradient[idx] }}>
        <FaImages style={{ fontSize: 40, opacity: 0.4, color: '#fff' }}/>
      </div>
      )
    : (
      <img src={src} alt={alt} className={className} onError={() => setErrored(true)}/>
      )
}

// ── Photo Lightbox ───────────────────────────────────────────────────────────
function PhotoLightbox({ items, index, onClose }) {
  const [current, setCurrent] = useState(index)
  const [liked, setLiked] = useState(false)

  const prev = () => setCurrent(c => (c - 1 + items.length) % items.length)
  const next = () => setCurrent(c => (c + 1) % items.length)

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowLeft') prev()
      if (e.key === 'ArrowRight') next()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const item = items[current]

  return (
    <div className="glb-backdrop" onClick={onClose}>
      <div className="glb-modal" onClick={e => e.stopPropagation()}>
        <button className="glb-close" onClick={onClose}><FaTimes/></button>
        <button className="glb-arrow glb-prev" onClick={prev}><FaChevronLeft/></button>
        <button className="glb-arrow glb-next" onClick={next}><FaChevronRight/></button>

        <div className="glb-img-wrap">
          <GalleryImg src={item.src} alt={item.alt}/>
        </div>

        <div className="glb-info">
          <h3>{item.label}</h3>
          <span className="glb-category">{item.category}</span>
          <div className="glb-actions">
            <button className={`glb-btn-like ${liked ? 'liked' : ''}`} onClick={() => setLiked(l => !l)}>
              <FaHeart/> {liked ? 'Đã thích' : 'Thích'}
            </button>
            <button className="glb-btn-share"><FaShare/> Chia sẻ</button>
            <a href={item.src} download className="glb-btn-dl"><FaDownload/> Tải xuống</a>
          </div>
          <p className="glb-counter">{current + 1} / {items.length}</p>
        </div>
      </div>
    </div>
  )
}

// ── Video Modal ──────────────────────────────────────────────────────────────
function VideoModal({ video, onClose }) {
  const videoRef = useRef(null)
  useEffect(() => {
    if (videoRef.current) videoRef.current.play()
    return () => { if (videoRef.current) videoRef.current.pause() }
  }, [])

  return (
    <div className="glb-backdrop" onClick={onClose}>
      <div className="glb-modal glb-modal--video" onClick={e => e.stopPropagation()}>
        <button className="glb-close" onClick={onClose}><FaTimes/></button>
        <video ref={videoRef} controls className="glb-video" src={video.src}/>
        <div className="glb-info glb-info--video">
          <h3>{video.title}</h3>
          <p>{video.description}</p>
        </div>
      </div>
    </div>
  )
}

// ── Main Page ────────────────────────────────────────────────────────────────
export default function GalleryPage() {
  const [tab, setTab] = useState('photos') // 'photos' | 'videos'
  const [activeCategory, setActiveCategory] = useState('Tất cả')
  const [search, setSearch] = useState('')
  const [lightboxIndex, setLightboxIndex] = useState(null)
  const [activeVideo, setActiveVideo] = useState(null)
  const [configuredMedia, setConfiguredMedia] = useState<any[]>([])

  useEffect(() => {
    axios
      .get('/api/public/media')
      .then((response) => setConfiguredMedia(response.data.data || []))
      .catch(() => {})
  }, [])

  const photos: any[] = configuredMedia.length
    ? configuredMedia
      .filter((item) => !/\.(mp4|webm|mov|ogv)$/i.test(item.url || ''))
      .map((item, index) => ({
        id: item.id,
        src: item.url,
        alt: item.altText || displayFileName(item.name),
        label: displayFileName(item.name),
        category: CATEGORY_LABELS[item.category] || 'Khác',
        span: gallerySpan(index)
      }))
    : PHOTOS

  const videos: any[] = configuredMedia.length
    ? configuredMedia
      .filter((item) => /\.(mp4|webm|mov|ogv)$/i.test(item.url || ''))
      .map((item) => ({
        id: item.id,
        src: item.url,
        thumbnail: item.url,
        title: displayFileName(item.name),
        description: item.altText || CATEGORY_LABELS[item.category] || 'Video khách sạn',
        duration: ''
      }))
    : VIDEOS

  const matchedPhotos = photos.filter(p => {
    const matchCat = activeCategory === 'Tất cả' || p.category === activeCategory
    const matchSearch = p.label.toLowerCase().includes(search.toLowerCase()) ||
      p.category.toLowerCase().includes(search.toLowerCase())
    return matchCat && matchSearch
  })

  const placeholderPhotos = Array.from(
    { length: Math.max(0, 12 - matchedPhotos.length) },
    (_, index) => ({
      id: `placeholder-${activeCategory}-${index}`,
      src: '',
      alt: 'Ảnh đang được cập nhật',
      label: 'Đang cập nhật',
      category: activeCategory === 'Tất cả' ? 'Thư viện khách sạn' : activeCategory,
      span: gallerySpan(matchedPhotos.length + index),
      isPlaceholder: true
    })
  )

  const filteredPhotos = [...matchedPhotos, ...placeholderPhotos]

  return (
    <div className="gallery-page">
      {/* ── Hero ── */}
      <section className="gp-hero">
        <div className="gp-hero-overlay"/>
        <div className="gp-hero-content">
          <span className="section-subtitle">Areca Resort</span>
          <h1 className="gp-hero-title">Thư Viện Ảnh & Video</h1>
          <p className="gp-hero-desc">Khám phá vẻ đẹp tuyệt vời của resort qua bộ sưu tập hình ảnh và video độc quyền</p>
        </div>
        <div className="gp-hero-wave">
          <svg viewBox="0 0 1440 80" preserveAspectRatio="none"><path d="M0,80 L1440,80 L1440,20 C1080,80 360,0 0,60Z" fill="#fff"/></svg>
        </div>
      </section>

      {/* ── Tab switcher ── */}
      <section className="gp-tabs-bar">
        <div className="container">
          <div className="gp-tabs">
            <button
              className={`gp-tab ${tab === 'photos' ? 'active' : ''}`}
              onClick={() => setTab('photos')}
              id="tab-photos"
            >
              <FaImages/> Hình ảnh <span className="gp-tab-count">{photos.length}</span>
            </button>
            <button
              className={`gp-tab ${tab === 'videos' ? 'active' : ''}`}
              onClick={() => setTab('videos')}
              id="tab-videos"
            >
              <FaVideo/> Video <span className="gp-tab-count">{videos.length}</span>
            </button>
          </div>

          {/* Search (only for photos) */}
          {tab === 'photos' && (
            <div className="gp-search-wrap">
              <FaSearch className="gp-search-icon"/>
              <input
                className="gp-search"
                type="text"
                placeholder="Tìm kiếm ảnh..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                id="gallery-search"
              />
            </div>
          )}
        </div>
      </section>

      {/* ── Photo tab ── */}
      {tab === 'photos' && (
        <section className="gp-photo-section">
          <div className="container">
            {/* Category filter */}
            <div className="gp-filters">
              {CATEGORIES.map(cat => (
                <button
                  key={cat}
                  className={`gp-filter-btn ${activeCategory === cat ? 'active' : ''}`}
                  onClick={() => setActiveCategory(cat)}
                  id={`filter-${cat.replace(/\s+/g, '-').toLowerCase()}`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Masonry grid */}
            {filteredPhotos.length === 0
              ? (
                <div className="gp-empty">
                  <FaImages/>
                  <p>Không tìm thấy ảnh phù hợp</p>
                </div>
                )
              : (
                <div className="gp-masonry">
                  {filteredPhotos.map((photo, idx) => (
                    <div
                      key={photo.id}
                      className={`gp-photo-item ${photo.span}`}
                      onClick={() => !photo.isPlaceholder && setLightboxIndex(idx)}
                      id={`photo-${photo.id}`}
                    >
                      <GalleryImg src={photo.src} alt={photo.alt}/>
                      {!photo.isPlaceholder && (
                        <div className="gp-photo-overlay">
                          <div className="gp-photo-info">
                            <span className="gp-photo-cat">{photo.category}</span>
                            <h3>{photo.label}</h3>
                            <button className="gp-photo-expand"><FaExpandAlt/></button>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
                )}
          </div>
        </section>
      )}

      {/* ── Video tab ── */}
      {tab === 'videos' && (
        <section className="gp-video-section">
          <div className="container">
            <div className="gp-video-grid">
              {videos.map(video => (
                <div
                  key={video.id}
                  className="gp-video-card"
                  onClick={() => setActiveVideo(video)}
                  id={`video-${video.id}`}
                >
                  <div className="gp-video-thumb">
                    {video.thumbnail === video.src
                      ? <video src={video.src} muted preload="metadata"/>
                      : <GalleryImg src={video.thumbnail} alt={video.title}/>}
                    <div className="gp-video-play-btn">
                      <FaPlay/>
                    </div>
                    <span className="gp-video-duration">{video.duration}</span>
                  </div>
                  <div className="gp-video-meta">
                    <h3>{video.title}</h3>
                    <p>{video.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── Stats strip ── */}
      <section className="gp-stats">
        <div className="container">
          <div className="gp-stats-grid">
            {[
              { num: `${photos.length}`, label: 'Hình ảnh' },
              { num: `${videos.length}`, label: 'Video' },
              { num: `${new Set(photos.map((photo) => photo.category)).size}`, label: 'Danh mục' },
              { num: '2026', label: 'Cập nhật' }
            ].map(s => (
              <div key={s.label} className="gp-stat">
                <span className="gp-stat-num">{s.num}</span>
                <span className="gp-stat-label">{s.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Lightbox */}
      {lightboxIndex !== null && (
        <PhotoLightbox
          items={matchedPhotos}
          index={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
        />
      )}

      {/* Video modal */}
      {activeVideo && (
        <VideoModal video={activeVideo} onClose={() => setActiveVideo(null)}/>
      )}
    </div>
  )
}
