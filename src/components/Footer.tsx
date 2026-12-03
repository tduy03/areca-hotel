import { useState, useEffect } from 'react'
import { Image } from 'antd'
import axios from 'axios'
import {
  FaCrown,
  FaFacebookF,
  FaInstagram,
  FaYoutube,
  FaTwitter,
  FaMapMarkerAlt,
  FaPhone,
  FaEnvelope,
  FaChevronRight,
  FaHeart
} from 'react-icons/fa'
import useWebsiteSettings from '../hooks/useWebsiteSettings'

const instaImages = [
  '/images/room_luxury.jpg',
  '/images/room_superior.jpg',
  '/images/room_suite.jpg',
  '/images/hotel_pool.jpg',
  '/images/hotel_about.jpg',
  '/images/hero_bg.jpg'
]

const menuLinks = [
  { label: 'Trang chủ', href: '#hero' },
  { label: 'Giới thiệu', href: '#about' },
  { label: 'Phòng nghỉ', href: '#rooms' },
  { label: 'Dịch vụ', href: '#services' },
  { label: 'Tin tức', href: '#blog' },
  { label: 'Liên hệ', href: '#contact' }
]

const quickLinks = [
  { label: 'About Us', href: '#about' },
  { label: 'Dịch vụ', href: '#services' },
  { label: 'Gallery', href: '#gallery' },
  { label: 'Latest News', href: '#blog' },
  { label: 'Contact Us', href: '#contact' }
]

export default function Footer() {
  const [email, setEmail] = useState('')
  const [libraryImages, setLibraryImages] = useState<any[]>([])
  const [previewVisible, setPreviewVisible] = useState(false)
  const [previewCurrent, setPreviewCurrent] = useState(0)
  const settings = useWebsiteSettings()

  useEffect(() => {
    axios
      .get('/api/public/media')
      .then((response) => {
        const uniqueImages = Array.from(
          new Map(
            (response.data.data || [])
              .filter((item) => !/\.(mp4|webm|mov|ogv)$/i.test(item.url || ''))
              .map((item) => [item.url, item])
          ).values()
        )
        const sourceImages = uniqueImages
          .sort(() => Math.random() - 0.5)
          .slice(0, 6)
        setLibraryImages(sourceImages)
      })
      .catch(() => {})
  }, [])

  const footerImages = libraryImages.length
    ? libraryImages.map((item) => ({
      src: item.url,
      alt: String(item.name || 'Ảnh thư viện').replace(/\.[^/.]+$/, '')
    }))
    : instaImages.map((src, i) => ({ src, alt: `Instagram ${i + 1}` }))

  const defaultSocialLinks = [
    { id: 'facebook', type: 'facebook', url: 'https://facebook.com', name: 'Facebook' },
    { id: 'instagram', type: 'instagram', url: 'https://instagram.com', name: 'Instagram' },
    { id: 'youtube', type: 'youtube', url: 'https://youtube.com', name: 'YouTube' },
    { id: 'x', type: 'x', url: 'https://x.com', name: 'X' }
  ]
  const socialLinks = Array.isArray(settings.socialLinks) && settings.socialLinks.length
    ? settings.socialLinks.filter((link) => link?.url)
    : defaultSocialLinks

  const socialIcon = (type) => {
    if (type === 'facebook') return <FaFacebookF/>
    if (type === 'instagram') return <FaInstagram/>
    if (type === 'youtube') return <FaYoutube/>
    if (type === 'zalo') { return <span style={{ fontWeight: 700, fontSize: 11 }}>Zalo</span> }
    if (type === 'x') return <span style={{ fontWeight: 700 }}>𝕏</span>
    return <FaTwitter/>
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    setEmail('')
  }

  const scrollTo = (href) => {
    const el = document.querySelector(href)
    if (el) el.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <footer className="footer" id="contact">
      {/* Instagram bar with Antd Image preview */}
      <div className="footer-instagram-bar">
        {footerImages.map((image, i) => (
          <div
            className="insta-item"
            key={`${image.src}-${i}`}
            role="button"
            tabIndex={0}
            onClick={() => {
              setPreviewCurrent(i)
              setPreviewVisible(true)
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                setPreviewCurrent(i)
                setPreviewVisible(true)
              }
            }}
          >
            <img src={image.src} alt={image.alt}/>
            <div className="insta-overlay">
              <FaInstagram/>
            </div>
          </div>
        ))}
      </div>

      {/* Antd Image Preview Group */}
      <div style={{ display: 'none' }}>
        <Image.PreviewGroup
          preview={{
            visible: previewVisible,
            current: previewCurrent,
            onVisibleChange: (visible, prevVisible, current) => {
              setPreviewVisible(visible)
              if (typeof current === 'number') {
                setPreviewCurrent(current)
              }
            }
          }}
        >
          {footerImages.map((image, i) => (
            <Image key={i} src={image.src} alt={image.alt}/>
          ))}
        </Image.PreviewGroup>
      </div>

      {/* Main footer */}
      <div className="footer-main">
        <div className="container">
          <div className="footer-grid">
            {/* Column 1 - Menu */}
            <div className="footer-col">
              <h4 className="footer-heading">Danh mục</h4>
              <ul className="footer-menu">
                {menuLinks.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      onClick={(e) => {
                        e.preventDefault()
                        scrollTo(link.href)
                      }}
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Column 2 - Center/Logo */}
            <div className="footer-col" style={{ textAlign: 'center' }}>
              <div className="footer-logo">
                <div className="footer-logo-icon" style={settings.logoUrl ? { background: 'transparent', boxShadow: 'none', padding: 0 } : undefined}>
                  {settings.logoUrl ? <img src={settings.logoUrl} alt={settings.brandName || 'Logo'} style={{ width: '100%', height: '100%', objectFit: 'contain' }}/> : <FaCrown/>}
                </div>
                <div className="logo-text">
                  <span className="logo-main">
                    {settings.brandName || 'Areca'}{' '}
                  </span>
                  <span className="logo-sub">
                    {settings.slogan || 'Resort'}
                  </span>
                </div>
              </div>
              <h4 className="footer-newsletter-title">
                Đăng ký nhận bản tin
              </h4>
              <p className="footer-newsletter-sub">
                Nhận thông tin ưu đãi và tin tức mới nhất từ Areca Resort
              </p>
              <form className="footer-newsletter-form" onSubmit={handleSubmit}>
                <input
                  type="email"
                  placeholder="Nhập email của bạn..."
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
                <button type="submit" aria-label="Đăng ký">
                  <FaChevronRight/>
                </button>
              </form>

              <div className="footer-social-bar">
                {socialLinks.map((link) => (
                  <a
                    key={link.id || link.type}
                    href={link.url}
                    className="social-circle"
                    target="_blank"
                    rel="noreferrer"
                    aria-label={link.name || link.type}
                  >
                    {socialIcon(link.type)}
                  </a>
                ))}
              </div>
            </div>

            {/* Column 3 - Quick Links */}
            <div className="footer-col">
              <h4 className="footer-heading">Liên kết</h4>
              <ul className="footer-menu">
                {quickLinks.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      onClick={(e) => {
                        e.preventDefault()
                        scrollTo(link.href)
                      }}
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
              <div className="footer-contact-info">
                <p>
                  <FaMapMarkerAlt/>{' '}
                  {settings.address || '123 Lê Lợi, Quận 1, TP. Hồ Chí Minh'}
                </p>
                <p>
                  <FaPhone/> {(typeof settings.primaryPhone === 'object' ? settings.primaryPhone?.value : settings.primaryPhone) || '+84 28 3822 0000'}
                </p>
                <p>
                  <FaEnvelope/>{' '}
                  {(typeof settings.primaryEmail === 'object' ? settings.primaryEmail?.value : settings.primaryEmail) || 'info@arecaresort.vn'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="footer-bottom">
        <div className="container">
          <p>
            {settings.footerCopyright || (
              <>
                © 2026 Areca Ninh Bình. Thiết kế với{' '}
                <FaHeart style={{ color: '#e74c3c' }}/> bởi{' '}
                <strong>Areca Ninh Bình</strong>. All rights reserved.
              </>
            )}
          </p>
        </div>
      </div>
    </footer>
  )
}
