import { useState, useEffect } from 'react'
import { NavLink, useHistory, useLocation } from 'react-router-dom'
import { FaCrown, FaChevronDown, FaTimes, FaEnvelope, FaFacebookF, FaInstagram, FaYoutube, FaTwitter, FaPhone } from 'react-icons/fa'

const NAV_LINKS = [
  { label: 'Trang chủ', to: '/', exact: true },
  { label: 'Giới thiệu', to: '/about' },
  {
    label: 'Phòng nghỉ',
    to: '/rooms',
    children: ['Phòng Superior', 'Phòng Deluxe', 'Phòng Suite', 'Phòng Luxury']
  },
  { label: 'Dịch vụ', to: '/services' },
  { label: 'Thư viện', to: '/gallery' },
  { label: 'Tin tức', to: '/news' },
  { label: 'Liên hệ', to: '/contact' }
]

export default function Header() {
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const history = useHistory()
  const location = useLocation()

  // Xử lý hiệu ứng scroll
  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 60)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // Close mobile menu on resize
  useEffect(() => {
    const handleResize = () => { if (window.innerWidth > 768) setMobileOpen(false) }
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  // Close mobile menu on route change
  useEffect(() => {
    setMobileOpen(false)
  }, [location.pathname])

  const handleLinkClick = (e, link) => {
    e.preventDefault()
    setMobileOpen(false)

    if (link.section) {
      // Navigate to home first, then scroll
      if (location.pathname !== '/') {
        history.push('/')
        setTimeout(() => {
          const el = document.querySelector(link.section)
          if (el) el.scrollIntoView({ behavior: 'smooth' })
        }, 300)
      } else {
        const el = document.querySelector(link.section)
        if (el) el.scrollIntoView({ behavior: 'smooth' })
      }
    } else {
      history.push(link.to)
    }
  }

  const isActiveLink = (link) => {
    if (link.section) return false
    if (link.to === '/') return location.pathname === '/'
    return location.pathname.startsWith(link.to)
  }

  return (
    <header className="header">
      {/* Top bar */}
      <div className="header-top-bar">
        <div className="container">
          <div className="header-top-inner">
            <div className="header-contact">
              <span><FaPhone style={{ color: 'var(--gold)' }}/> +84 28 3822 0000</span>
              <span><FaEnvelope style={{ color: 'var(--gold)' }}/> info@arecaresort.vn</span>
            </div>
            <div className="header-socials">
              <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" aria-label="Facebook"><FaFacebookF/></a>
              <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" aria-label="Instagram"><FaInstagram/></a>
              <a href="https://youtube.com" target="_blank" rel="noopener noreferrer" aria-label="YouTube"><FaYoutube/></a>
              <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" aria-label="Twitter"><FaTwitter/></a>
            </div>
          </div>
        </div>
      </div>

      {/* Navbar */}
      <nav className={`navbar ${scrolled ? 'scrolled' : ''}`}>
        <div className="container">
          <div className="nav-inner">
            {/* Logo */}
            <NavLink to="/" className="logo">
              <div className="logo-icon"><FaCrown/></div>
              <div className="logo-text">
                <span className="logo-main">Areca </span>
                <span className="logo-sub">Resort</span>
              </div>
            </NavLink>

            {/* Desktop Nav */}
            <ul className="nav-menu">
              {NAV_LINKS.map((link) => (
                <li key={link.label} className="nav-item">
                  <a
                    href={link.section ? `${link.to}${link.section}` : link.to}
                    className={`nav-link ${isActiveLink(link) ? 'active' : ''}`}
                    onClick={(e) => handleLinkClick(e, link)}
                  >
                    {link.label}
                    {link.children && <FaChevronDown/>}
                  </a>
                  {link.children && (
                    <ul className="dropdown">
                      {link.children.map((child) => {
                        const slugMap = {
                          'Phòng Superior': 'superior',
                          'Phòng Deluxe': 'deluxe',
                          'Phòng Suite': 'suite',
                          'Phòng Luxury': 'luxury'
                        }
                        const slug = slugMap[child] || 'superior'
                        return (
                          <li key={child}>
                            <a
                              href={`/rooms/${slug}`}
                              onClick={(e) => {
                                e.preventDefault()
                                history.push(`/rooms/${slug}`)
                              }}
                            >
                              {child}
                            </a>
                          </li>
                        )
                      })}
                    </ul>
                  )}
                </li>
              ))}
            </ul>

            {/* Actions */}
            <div className="nav-actions">
              <a
                href="/rooms"
                className="btn-booking"
                onClick={(e) => {
                  e.preventDefault()
                  history.push('/rooms')
                }}
              >
                Đặt phòng
              </a>
              <button
                className={`hamburger ${mobileOpen ? 'open' : ''}`}
                onClick={() => setMobileOpen(!mobileOpen)}
                aria-label="Menu"
              >
                <span/><span/><span/>
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Nav */}
      <div className={`mobile-nav ${mobileOpen ? 'open' : ''}`}>
        <button className="mobile-close" onClick={() => setMobileOpen(false)}>
          <FaTimes/>
        </button>
        <ul>
          {NAV_LINKS.map((link) => (
            <li key={link.label}>
              <a
                href={link.section ? `${link.to}${link.section}` : link.to}
                className={isActiveLink(link) ? 'active' : ''}
                onClick={(e) => handleLinkClick(e, link)}
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </header>
  )
}
