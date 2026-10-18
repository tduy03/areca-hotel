import { useState } from 'react'
import { FaCrown, FaFacebookF, FaInstagram, FaYoutube, FaTwitter, FaMapMarkerAlt, FaPhone, FaEnvelope, FaChevronRight, FaHeart } from 'react-icons/fa'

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
      {/* Instagram bar */}
      <div className="footer-instagram-bar">
        {instaImages.map((src, i) => (
          <div className="insta-item" key={i}>
            <img src={src} alt={`Instagram ${i + 1}`}/>
            <div className="insta-overlay"><FaInstagram/></div>
          </div>
        ))}
      </div>

      {/* Main footer */}
      <div className="footer-main">
        <div className="container">
          <div className="footer-grid">
            {/* Column 1 - Menu */}
            <div className="footer-col">
              <h4 className="footer-heading">Danh mục</h4>
              <ul className="footer-menu">
                {menuLinks.map(link => (
                  <li key={link.label}>
                    <a href={link.href} onClick={e => { e.preventDefault(); scrollTo(link.href) }}>
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Column 2 - Center/Logo */}
            <div className="footer-col" style={{ textAlign: 'center' }}>
              <div className="footer-logo">
                <div className="footer-logo-icon"><FaCrown/></div>
                <div className="logo-text">
                  <span className="logo-main">Areca </span>
                  <span className="logo-sub">Resort</span>
                </div>
              </div>
              <h4 className="footer-newsletter-title">Đăng ký để nhận bản tin</h4>
              <form className="newsletter-form" onSubmit={handleSubmit}>
                <input
                  type="email"
                  placeholder="Nhập email..."
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                />
                <button type="submit">
                  Đăng ký <FaChevronRight/>
                </button>
              </form>
              <div className="footer-social">
                <a href="#" aria-label="Facebook"><FaFacebookF/></a>
                <a href="#" aria-label="Instagram"><FaInstagram/></a>
                <a href="#" aria-label="YouTube"><FaYoutube/></a>
                <a href="#" aria-label="Twitter"><FaTwitter/></a>
              </div>
            </div>

            {/* Column 3 - Quick Links */}
            <div className="footer-col">
              <h4 className="footer-heading">Liên kết</h4>
              <ul className="footer-menu">
                {quickLinks.map(link => (
                  <li key={link.label}>
                    <a href={link.href} onClick={e => { e.preventDefault(); scrollTo(link.href) }}>
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
              <div className="footer-contact-info">
                <p><FaMapMarkerAlt/> 123 Lê Lợi, Quận 1, TP. Hồ Chí Minh</p>
                <p><FaPhone/> +84 28 3822 0000</p>
                <p><FaEnvelope/> info@arecaresort.vn</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="footer-bottom">
        <div className="container">
          <p>
            © 2026 VDCD Ninh Bình. Thiết kế với <FaHeart style={{ color: '#e74c3c' }}/> bởi&nbsp;
            <strong>VDCD Ninh Bình</strong>. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  )
}
