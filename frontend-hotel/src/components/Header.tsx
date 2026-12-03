import React, { useState, useEffect } from 'react'
import { NavLink, Link, useHistory, useLocation } from 'react-router-dom'
import {
  FaCrown,
  FaChevronDown,
  FaTimes,
  FaEnvelope,
  FaFacebookF,
  FaInstagram,
  FaYoutube,
  FaTwitter,
  FaPhone,
  FaShoppingCart
} from 'react-icons/fa'
import useWebsiteSettings from '../hooks/useWebsiteSettings'
import { useCart } from '../context/CartContext'

const NAV_LINKS: { label: string; to: string; exact?: boolean; section?: string; children?: string[] }[] = [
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
  const settings = useWebsiteSettings()
  const { totalItems } = useCart()
  const socialLinks = Array.isArray(settings.socialLinks)
    ? settings.socialLinks
    : []
  const socialIcon = (type: string): JSX.Element => {
    if (type === 'facebook') return <FaFacebookF/>
    if (type === 'instagram') return <FaInstagram/>
    if (type === 'youtube') return <FaYoutube/>
    if (type === 'zalo') return <span style={{ fontSize: 10, fontWeight: 700 }}>Zalo</span>
    if (type === 'x') return <span style={{ fontWeight: 700 }}>𝕏</span>
    return <FaTwitter/>
  }

  // Xử lý hiệu ứng scroll
  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 60)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // Close mobile menu on resize
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth > 768) setMobileOpen(false)
    }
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
              <span>
                <FaPhone style={{ color: 'var(--gold)' }}/>{' '}
                {(typeof settings.primaryPhone === 'object' ? settings.primaryPhone?.value : settings.primaryPhone) || '+84 28 3822 0000'}
              </span>
              <span>
                <FaEnvelope style={{ color: 'var(--gold)' }}/>{' '}
                {(typeof settings.primaryEmail === 'object' ? settings.primaryEmail?.value : settings.primaryEmail) || 'info@arecaresort.vn'}
              </span>
            </div>
            <div className="header-socials">
              {(socialLinks.length
                ? socialLinks
                : [
                    { type: 'facebook', url: 'https://facebook.com' },
                    { type: 'instagram', url: 'https://instagram.com' },
                    { type: 'youtube', url: 'https://youtube.com' },
                    { type: 'x', url: 'https://x.com' }
                  ]
              ).map((link) => (
                <a
                  key={link.type}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={link.type}
                >
                  {socialIcon(link.type)}
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Navbar */}
      <nav className={`navbar ${scrolled ? 'scrolled' : ''}`}>
        <div className="container">
          <div className="nav-inner">
            {/* Logo */}
            <a href="/" className="logo btn-primary-home">
              <div className="logo-icon" style={settings.logoUrl ? { background: 'transparent', boxShadow: 'none', padding: 0 } : undefined}>
                {settings.logoUrl ? <img src={settings.logoUrl} alt={settings.brandName || 'Logo'} style={{ width: '100%', height: '100%', objectFit: 'contain' }}/> : <FaCrown/>}
              </div>
              <div className="logo-text">
                <span className="logo-main">
                  {settings.brandName || 'Areca'}{' '}
                </span>
                <span className="logo-sub">{settings.slogan || 'Resort'}</span>
              </div>
            </a>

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
              <button
                type="button"
                className="cart-icon-btn"
                onClick={() => history.push('/cart')}
                title="Phòng đã chọn"
                aria-label="Phòng đã chọn"
              >
                <FaShoppingCart/>
                {totalItems > 0 && (
                  <span className="cart-badge">{totalItems > 99 ? '99+' : totalItems}</span>
                )}
              </button>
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
                <span/>
                <span/>
                <span/>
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
