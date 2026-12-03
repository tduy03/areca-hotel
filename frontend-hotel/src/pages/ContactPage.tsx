import { useEffect, useState } from 'react'
import axios from 'axios'
import useWebsiteSettings from '../hooks/useWebsiteSettings'
import {
  FaMapMarkerAlt,
  FaPhone,
  FaEnvelope,
  FaClock,
  FaFacebookF,
  FaInstagram,
  FaYoutube,
  FaTwitter,
  FaChevronDown,
  FaCheckCircle,
  FaTimesCircle,
  FaPaperPlane,
  FaSpinner,
  FaWhatsapp,
  FaHeadset,
  FaConciergeBell,
  FaCar
} from 'react-icons/fa'

// ─────────────────────────────────────────────
//  DATA
// ─────────────────────────────────────────────
const CONTACT_INFO = [
  {
    icon: <FaMapMarkerAlt/>,
    label: 'Địa chỉ',
    lines: ['168 Nguyễn Tất Thành, An Hải Bắc', 'Sơn Trà, Đà Nẵng, Việt Nam'],
    color: '#e8a700',
    action: { label: 'Xem bản đồ', href: 'https://maps.google.com' }
  },
  {
    icon: <FaPhone/>,
    label: 'Điện thoại',
    lines: ['+84 28 3822 0000', '+84 905 123 456'],
    color: '#173D2D',
    action: { label: 'Gọi ngay', href: 'tel:+84283822000' }
  },
  {
    icon: <FaEnvelope/>,
    label: 'Email',
    lines: ['info@arecaresort.vn', 'booking@arecaresort.vn'],
    color: '#e8a700',
    action: { label: 'Gửi email', href: 'mailto:info@arecaresort.vn' }
  },
  {
    icon: <FaClock/>,
    label: 'Giờ làm việc',
    lines: ['Lễ tân: 24/7', 'CSKH: 08:00 – 22:00'],
    color: '#173D2D',
    action: null
  }
]

const FAQS = [
  {
    q: 'Chính sách hủy đặt phòng như thế nào?',
    a: 'Quý khách có thể hủy miễn phí trước 48 giờ so với ngày nhận phòng. Hủy trong vòng 48 giờ sẽ bị tính phí 1 đêm đầu tiên.'
  },
  {
    q: 'Resort có hỗ trợ đưa đón sân bay không?',
    a: 'Chúng tôi cung cấp dịch vụ đưa đón sân bay Đà Nẵng 24/7. Vui lòng đặt trước ít nhất 24 giờ để chúng tôi sắp xếp phương tiện phù hợp.'
  },
  {
    q: 'Thời gian nhận và trả phòng là mấy giờ?',
    a: 'Giờ nhận phòng (Check-in): 14:00. Giờ trả phòng (Check-out): 12:00 trưa. Chúng tôi hỗ trợ lưu hành lý miễn phí nếu quý khách cần.'
  },
  {
    q: 'Resort có nhận tổ chức sự kiện không?',
    a: 'Areca Resort có đội ngũ chuyên tổ chức sự kiện, tiệc cưới, hội nghị với sức chứa từ 50 đến 500 khách. Vui lòng liên hệ để được tư vấn chi tiết.'
  },
  {
    q: 'Có thể đặt phòng cho nhóm đông người không?',
    a: 'Chúng tôi có gói đặt phòng nhóm với ưu đãi đặc biệt cho từ 10 phòng trở lên. Liên hệ bộ phận kinh doanh để nhận báo giá tốt nhất.'
  }
]

const QUICK_CONTACTS = [
  {
    icon: <FaHeadset/>,
    label: 'Hỗ trợ 24/7',
    desc: 'Tổng đài luôn sẵn sàng',
    color: '#173D2D'
  },
  {
    icon: <FaConciergeBell/>,
    label: 'Đặt phòng',
    desc: 'Tư vấn & đặt phòng nhanh',
    color: '#e8a700'
  },
  {
    icon: <FaCar/>,
    label: 'Đưa đón sân bay',
    desc: 'Miễn phí cho hạng Suite+',
    color: '#173D2D'
  },
  {
    icon: <FaWhatsapp/>,
    label: 'WhatsApp',
    desc: '+84 905 123 456',
    color: '#25d366'
  }
]

const DEPARTMENTS = [
  'Đặt phòng',
  'Sự kiện & Tiệc cưới',
  'Spa & Wellness',
  'Nhà hàng',
  'Dịch vụ đưa đón',
  'Khiếu nại & Góp ý',
  'Hợp tác kinh doanh',
  'Khác'
]

// ─────────────────────────────────────────────
//  FAQ Item
// ─────────────────────────────────────────────
function FaqItem({ faq, index }) {
  const [open, setOpen] = useState(false)
  return (
    <div className={`cp-faq-item ${open ? 'open' : ''}`}>
      <button
        className="cp-faq-q"
        onClick={() => setOpen((o) => !o)}
        id={`faq-${index}`}
      >
        <span>{faq.q}</span>
        <FaChevronDown className="cp-faq-icon"/>
      </button>
      <div className="cp-faq-a">
        <p>{faq.a}</p>
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────
//  Main Page
// ─────────────────────────────────────────────
export default function ContactPage() {
  const settings = useWebsiteSettings()
  const [contactSettings, setContactSettings] = useState<any>({})
  const [policySettings, setPolicySettings] = useState<any>({})
  const [activePolicy, setActivePolicy] = useState(null)
  useEffect(() => {
    axios.get('/api/public/website-settings/contact').then(response => setContactSettings(response.data.data || {})).catch(() => {})
    axios.get('/api/public/website-settings/faq').then(response => setPolicySettings(response.data.data || {})).catch(() => {})
  }, [])
  const policyContent = activePolicy === 'privacy'
    ? {
        title: 'Chính sách bảo mật',
        text: policySettings.privacyPolicy || 'Areca Resort cam kết bảo vệ thông tin cá nhân của khách hàng. Thông tin được cung cấp chỉ được sử dụng để xử lý đặt phòng, hỗ trợ dịch vụ và cải thiện trải nghiệm lưu trú.'
      }
    : {
        title: 'Điều khoản sử dụng',
        text: policySettings.termsOfUse || 'Khi sử dụng website và dịch vụ của Areca Resort, quý khách đồng ý cung cấp thông tin chính xác và tuân thủ các quy định đặt phòng, thanh toán, thay đổi hoặc hủy đặt phòng của resort.'
      }
  const contactInfo = [
    {
      ...CONTACT_INFO[0],
      lines: (settings.address || CONTACT_INFO[0].lines.join(', ')).split('\n'),
      action: {
        label: 'Xem bản đồ',
        href:
          settings.mapUrl ||
          `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(settings.address || CONTACT_INFO[0].lines.join(', '))}`
      }
    },
    {
      ...CONTACT_INFO[1],
      lines: settings.phones.length ? settings.phones : CONTACT_INFO[1].lines,
      action: {
        label: 'Gọi ngay',
        href: `tel:${settings.primaryPhone || '+84283822000'}`
      }
    },
    {
      ...CONTACT_INFO[2],
      lines: settings.emails.length ? settings.emails : CONTACT_INFO[2].lines,
      action: {
        label: 'Gửi email',
        href: `mailto:${settings.primaryEmail || 'info@arecaresort.vn'}`
      }
    },
    { ...CONTACT_INFO[3], lines: [settings.workingHours || 'Lễ tân: 24/7'] }
  ]
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    department: '',
    subject: '',
    message: '',
    agree: false
  })
  const [errors, setErrors] = useState<any>({})
  const [status, setStatus] = useState('idle') // 'idle' | 'sending' | 'success' | 'error'

  const validate = () => {
    const e: any = {}
    if (!form.name.trim()) e.name = 'Vui lòng nhập họ tên'
    if (!form.email.trim()) e.email = 'Vui lòng nhập email'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) { e.email = 'Email không hợp lệ' }
    if (!form.subject.trim()) e.subject = 'Vui lòng nhập chủ đề'
    if (!form.message.trim()) e.message = 'Vui lòng nhập nội dung'
    if (!form.agree) e.agree = 'Vui lòng đồng ý với điều khoản'
    return e
  }

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setForm((f) => ({ ...f, [name]: type === 'checkbox' ? checked : value }))
    if (errors[name]) setErrors((er) => ({ ...er, [name]: '' }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length) {
      setErrors(errs)
      return
    }
    setStatus('sending')
    try {
      await axios.post('/api/public/contacts', {
        name: form.name,
        email: form.email,
        phone: form.phone || 'Chưa cung cấp',
        subject: form.subject || form.department,
        message: form.message
      })
      setStatus('success')
    } catch {
      setStatus('error')
    }
  }

  const handleReset = () => {
    setForm({
      name: '',
      email: '',
      phone: '',
      department: '',
      subject: '',
      message: '',
      agree: false
    })
    setErrors({})
    setStatus('idle')
  }

  return (
    <div className="contact-page">
      {/* ── Hero ── */}
      <section className="cp-hero">
        <div className="cp-hero-overlay"/>
        <div className="cp-hero-content">
          <span className="section-subtitle">{contactSettings.hero?.eyebrow || 'Liên hệ với chúng tôi'}</span>
          <h1 className="cp-hero-title">{contactSettings.hero?.title || 'Chúng Tôi Luôn Sẵn Sàng Phục Vụ'}</h1>
          <p className="cp-hero-desc">
            {contactSettings.hero?.description || 'Đội ngũ chuyên gia của Areca Resort sẵn sàng hỗ trợ quý khách 24/7. Hãy để lại thông tin, chúng tôi sẽ liên hệ lại trong thời gian sớm nhất.'}
          </p>
          <div className="cp-hero-badges">
            {(contactSettings.quickContacts?.length ? contactSettings.quickContacts.map((item, index) => ({ ...QUICK_CONTACTS[index % QUICK_CONTACTS.length], label: item.title, desc: item.description })) : QUICK_CONTACTS).map((q) => (
              <div key={q.label} className="cp-hero-badge">
                <span className="cp-hero-badge-icon" style={{ color: q.color }}>
                  {q.icon}
                </span>
                <div>
                  <strong>{q.label}</strong>
                  <span>{q.desc}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="cp-hero-wave">
          <svg viewBox="0 0 1440 80" preserveAspectRatio="none">
            <path
              d="M0,80 L1440,80 L1440,20 C1080,80 360,0 0,60Z"
              fill="#fff"
            />
          </svg>
        </div>
      </section>

      {/* ── Contact info cards ── */}
      <section className="cp-info-section">
        <div className="container">
          <div className="cp-info-grid">
            {contactInfo.map((info) => (
              <div key={info.label} className="cp-info-card">
                <div
                  className="cp-info-icon"
                  style={{ background: `${info.color}18`, color: info.color }}
                >
                  {info.icon}
                </div>
                <div className="cp-info-body">
                  <h3>{info.label}</h3>
                  {info.lines.map((line, i) => (
                    <p key={i}>{line}</p>
                  ))}
                  {info.action && (
                    <a
                      href={info.action.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="cp-info-link"
                    >
                      {info.action.label} →
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Main content: form + map ── */}
      <section className="cp-main-section">
        <div className="container">
          <div className="cp-main-grid">
            {/* Left: Contact form */}
            <div className="cp-form-col">
              <div className="cp-form-header">
                <span className="section-subtitle">Gửi tin nhắn</span>
                <h2 className="section-title">Liên Hệ Trực Tiếp</h2>
                <p>
                  Điền vào form bên dưới, chúng tôi sẽ phản hồi trong vòng 24
                  giờ.
                </p>
              </div>

              {status === 'success'
                ? (
                  <div className="cp-success-msg">
                    <div className="cp-success-icon">
                      <FaCheckCircle/>
                    </div>
                    <h3>Gửi thành công!</h3>
                    <p>
                      Cảm ơn <strong>{form.name}</strong>! Chúng tôi đã nhận được
                      tin nhắn của bạn và sẽ phản hồi qua email{' '}
                      <em>{form.email}</em> trong thời gian sớm nhất.
                    </p>
                    <button className="cp-btn-outline" onClick={handleReset}>
                      Gửi tin nhắn khác
                    </button>
                  </div>
                  )
                : (
                  <form
                    className="cp-form"
                    onSubmit={handleSubmit}
                    noValidate
                    id="contact-form"
                  >
                    {/* Row 1 */}
                    <div className="cp-form-row">
                      <div className={`cp-field ${errors.name ? 'error' : ''}`}>
                        <label htmlFor="cf-name">
                          Họ và tên <span>*</span>
                        </label>
                        <input
                          id="cf-name"
                          name="name"
                          type="text"
                          placeholder="Nguyễn Văn A"
                          value={form.name}
                          onChange={handleChange}
                        />
                        {errors.name && (
                          <span className="cp-err">{errors.name}</span>
                        )}
                      </div>
                      <div className={`cp-field ${errors.email ? 'error' : ''}`}>
                        <label htmlFor="cf-email">
                          Email <span>*</span>
                        </label>
                        <input
                          id="cf-email"
                          name="email"
                          type="email"
                          placeholder="example@email.com"
                          value={form.email}
                          onChange={handleChange}
                        />
                        {errors.email && (
                          <span className="cp-err">{errors.email}</span>
                        )}
                      </div>
                    </div>

                    {/* Row 2 */}
                    <div className="cp-form-row">
                      <div className="cp-field">
                        <label htmlFor="cf-phone">Số điện thoại</label>
                        <input
                          id="cf-phone"
                          name="phone"
                          type="tel"
                          placeholder="+84 905 xxx xxx"
                          value={form.phone}
                          onChange={handleChange}
                        />
                      </div>
                      <div className="cp-field">
                        <label htmlFor="cf-dept">Bộ phận cần liên hệ</label>
                        <select
                          id="cf-dept"
                          name="department"
                          value={form.department}
                          onChange={handleChange}
                        >
                          <option value="">-- Chọn bộ phận --</option>
                          {DEPARTMENTS.map((d) => (
                            <option key={d} value={d}>
                              {d}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {/* Subject */}
                    <div className={`cp-field ${errors.subject ? 'error' : ''}`}>
                      <label htmlFor="cf-subject">
                        Chủ đề <span>*</span>
                      </label>
                      <input
                        id="cf-subject"
                        name="subject"
                        type="text"
                        placeholder="Tiêu đề tin nhắn của bạn..."
                        value={form.subject}
                        onChange={handleChange}
                      />
                      {errors.subject && (
                        <span className="cp-err">{errors.subject}</span>
                      )}
                    </div>

                    {/* Message */}
                    <div className={`cp-field ${errors.message ? 'error' : ''}`}>
                      <label htmlFor="cf-message">
                        Nội dung <span>*</span>
                      </label>
                      <textarea
                        id="cf-message"
                        name="message"
                        rows={5}
                        placeholder="Mô tả chi tiết yêu cầu của bạn..."
                        value={form.message}
                        onChange={handleChange}
                      />
                      <div className="cp-char-count">
                        {form.message.length} ký tự
                      </div>
                      {errors.message && (
                        <span className="cp-err">{errors.message}</span>
                      )}
                    </div>

                    {/* Agree */}
                    <div
                      className={`cp-field cp-field--check ${errors.agree ? 'error' : ''}`}
                    >
                      <label className="cp-checkbox-label">
                        <input
                          id="cf-agree"
                          name="agree"
                          type="checkbox"
                          checked={form.agree}
                          onChange={handleChange}
                        />
                        <span className="cp-checkbox-custom"/>
                        <span>
                          Tôi đồng ý với{' '}
                          <a href="#privacy-policy" onClick={(e) => { e.preventDefault(); setActivePolicy('privacy') }}>
                            Chính sách bảo mật
                          </a>{' '}
                          và{' '}
                          <a href="#terms-of-use" onClick={(e) => { e.preventDefault(); setActivePolicy('terms') }}>
                            Điều khoản sử dụng
                          </a>
                        </span>
                      </label>
                      {errors.agree && (
                        <span className="cp-err">{errors.agree}</span>
                      )}
                    </div>

                    {/* Submit */}
                    <button
                      type="submit"
                      className={`cp-submit-btn ${status === 'sending' ? 'sending' : ''}`}
                      disabled={status === 'sending'}
                      id="contact-submit"
                    >
                      {status === 'sending'
                        ? (
                          <>
                            <FaSpinner className="spin"/> Đang gửi...
                          </>
                          )
                        : (
                          <>
                            <FaPaperPlane/> Gửi tin nhắn
                          </>
                          )}
                    </button>
                  </form>
                  )}
            </div>

            {/* Right: Map + Sidebar info */}
            <div className="cp-map-col">
              {/* Map embed */}
              <div className="cp-map-wrap">
                <div className="cp-map-label">
                  <FaMapMarkerAlt/> Areca Resort – Đà Nẵng
                </div>
                <iframe
                  title="Areca Resort Map"
                  src={`https://www.google.com/maps?q=${encodeURIComponent(settings.address || 'Areca Resort')}&output=embed`}
                  className="cp-map-iframe"
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>

              {/* Social media */}
              <div className="cp-social-card">
                <h3>Kết nối với chúng tôi</h3>
                <p>
                  Theo dõi {settings.brandName || 'khách sạn'} trên mạng xã hội để cập nhật ưu đãi mới nhất
                </p>
                <div className="cp-socials">
                  {(settings.socialLinks?.length ? settings.socialLinks : [{ type: 'facebook', url: 'https://facebook.com' }, { type: 'instagram', url: 'https://instagram.com' }, { type: 'youtube', url: 'https://youtube.com' }, { type: 'x', url: 'https://x.com' }]).map(link => <a key={link.type} href={link.url} target="_blank" rel="noopener noreferrer" className={`cp-social-btn cp-social-btn--${link.type === 'facebook' ? 'fb' : link.type === 'instagram' ? 'ig' : link.type === 'youtube' ? 'yt' : 'tw'}`} aria-label={link.type}>{link.type === 'facebook' ? <FaFacebookF/> : link.type === 'instagram' ? <FaInstagram/> : link.type === 'youtube' ? <FaYoutube/> : link.type === 'zalo' ? <strong>Zalo</strong> : link.type === 'x' ? <strong>𝕏</strong> : <FaTwitter/>} <span>{link.type === 'x' ? 'X' : link.type === 'zalo' ? 'Zalo' : link.type}</span></a>)}
                </div>
              </div>

              {/* Working hours */}
              <div className="cp-hours-card">
                <h3>
                  <FaClock/> Giờ làm việc chi tiết
                </h3>
                <ul className="cp-hours-list">
                  {(contactSettings.workingHoursDetails?.length
                    ? contactSettings.workingHoursDetails
                    : (Array.isArray(settings.workingHoursDetails) && settings.workingHoursDetails.length
                        ? settings.workingHoursDetails
                        : [
                            { dept: 'Lễ tân & Tiếp tân', hours: '24/7' },
                            { dept: 'Đặt phòng (online)', hours: '24/7' },
                            { dept: 'CSKH qua điện thoại', hours: '08:00 – 22:00' },
                            { dept: 'Nhà hàng', hours: '06:00 – 23:00' },
                            { dept: 'Spa & Wellness', hours: '08:00 – 21:00' },
                            { dept: 'Phòng Gym', hours: '06:00 – 22:00' }
                          ])
                  ).map((h) => (
                    <li key={h.department || h.dept}>
                      <span className="cp-hours-dept">
                        {h.department || h.dept}
                      </span>
                      <span className="cp-hours-time">{h.hours}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── FAQ ── */}
      <section className="cp-faq-section">
        <div className="container">
          <div className="cp-faq-inner">
            <div className="cp-faq-header">
              <span className="section-subtitle">FAQ</span>
              <h2 className="section-title">Câu Hỏi Thường Gặp</h2>
              <p>Những câu hỏi phổ biến mà khách hàng hay hỏi chúng tôi.</p>
            </div>
            <div className="cp-faq-list">
              {(policySettings.faqs?.length ? policySettings.faqs.map(item => ({ q: item.question, a: item.answer })) : contactSettings.faqs?.length ? contactSettings.faqs.map(item => ({ q: item.question, a: item.answer })) : FAQS).map((faq, i) => (
                <FaqItem key={i} faq={faq} index={i}/>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── CTA strip ── */}
      <section className="cp-cta-strip">
        <div className="container">
          <div className="cp-cta-inner">
            <div>
              <h2>Sẵn sàng trải nghiệm sự sang trọng?</h2>
              <p>Đặt phòng ngay hôm nay và nhận ưu đãi sớm lên đến 30%</p>
            </div>
            <div className="cp-cta-btns">
              <a
                href="tel:+84283822000"
                className="cp-cta-btn cp-cta-btn--primary"
              >
                <FaPhone/> Gọi đặt phòng
              </a>
              <a
                href="#contact-form"
                className="cp-cta-btn cp-cta-btn--outline"
              >
                <FaEnvelope/> Gửi yêu cầu
              </a>
            </div>
          </div>
        </div>
      </section>
      {activePolicy && (
        <div className="cp-policy-overlay" role="presentation" onMouseDown={() => setActivePolicy(null)}>
          <section className="cp-policy-modal" role="dialog" aria-modal="true" aria-labelledby="cp-policy-title" onMouseDown={(event) => event.stopPropagation()}>
            <button type="button" className="cp-policy-close" onClick={() => setActivePolicy(null)} aria-label="Đóng">×</button>
            <div className="cp-policy-scroll">
              <span className="section-subtitle">ARECA RESORT</span>
              <h2 id="cp-policy-title">{policyContent.title}</h2>
              {activePolicy === 'terms' && <p className="cp-policy-time">Giờ nhận phòng: {policySettings.checkIn || '14:00'} · Giờ trả phòng: {policySettings.checkOut || '12:00'}</p>}
              <div className="cp-policy-text">{policyContent.text}</div>
              {activePolicy === 'terms' && policySettings.bookingPolicy && <><h3>Chính sách đặt phòng</h3><div className="cp-policy-text">{policySettings.bookingPolicy}</div></>}
              {activePolicy === 'terms' && policySettings.cancellationPolicy && <><h3>Chính sách hủy / hoàn tiền</h3><div className="cp-policy-text">{policySettings.cancellationPolicy}</div></>}
              <button type="button" className="cp-policy-accept" onClick={() => { setForm((current) => ({ ...current, agree: true })); setErrors((current) => ({ ...current, agree: undefined })); setActivePolicy(null) }}>Tôi đã đọc và đồng ý</button>
            </div>
          </section>
        </div>
      )}
    </div>
  )
}
