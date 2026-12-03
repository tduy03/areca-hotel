import { useState, useEffect, useMemo } from 'react'
import axios from 'axios'
import { useParams, Link, useHistory } from 'react-router-dom'
import {
  FaCalendarAlt,
  FaClock,
  FaEye,
  FaHeart,
  FaRegHeart,
  FaBookmark,
  FaRegBookmark,
  FaShareAlt,
  FaChevronLeft,
  FaChevronRight,
  FaComment,
  FaSearch,
  FaCheck,
  FaAngleRight,
  FaQuoteLeft,
  FaTimes,
  FaLink,
  FaPaperPlane
} from 'react-icons/fa'
import { BLOG_POSTS, BLOG_CATEGORIES, getBlogPostByIdOrSlug } from '../data/blogData'
import { notify } from 'src/utils/notify.util'
import { ENotify } from 'src/constants/enum'
import './BlogDetailPage.scss'

export default function BlogDetailPage() {
  const { id }: any = useParams()
  const history = useHistory()

  const [configuredPosts, setConfiguredPosts] = useState<any[]>([])
  useEffect(() => {
    axios.get('/api/public/site-contents/news').then((response) => {
      const config = JSON.parse(response.data?.data || '{}')
      const items = (config.posts || []).filter((item) => item.status !== 'DRAFT').map((item, index) => ({
        ...item,
        id: item.id || item.slug || `post-${index}`,
        image: item.image || '/images/hotel_about.jpg',
        author: item.author || 'Areca Resort',
        authorAvatar: item.authorAvatar || '/images/avatar_customer_1.jpg',
        date: item.date || new Date().toISOString().slice(0, 10),
        dateDisplay: item.dateDisplay || item.date || '',
        readTime: item.readTime || '5 phút',
        views: Number(item.views || 0),
        likes: Number(item.likes || 0),
        tags: item.tags || [],
        content: item.content || { sections: [] },
        comments: item.comments || []
      }))
      if (items.length) setConfiguredPosts(items)
    }).catch(() => {})
  }, [])
  const posts = configuredPosts.length ? configuredPosts : BLOG_POSTS

  // Find article by id or slug
  const post = useMemo(() => configuredPosts.length
    ? configuredPosts.find((item) => String(item.id) === String(id) || item.slug === id)
    : getBlogPostByIdOrSlug(id), [id, configuredPosts])

  // Interactive local states
  const [isLiked, setIsLiked] = useState(false)
  const [likeCount, setLikeCount] = useState(post ? post.likes : 0)
  const [isBookmarked, setIsBookmarked] = useState(false)
  const [copiedLink, setCopiedLink] = useState(false)
  const [isTocOpen, setIsTocOpen] = useState(true)

  // Sidebar search
  const [sidebarSearch, setSidebarSearch] = useState('')

  // Comments state
  const [comments, setComments] = useState(post?.comments || [])
  const [commentForm, setCommentForm] = useState({ name: '', email: '', comment: '' })
  const [commentSuccess, setCommentSuccess] = useState(false)

  // Newsletter state
  const [newsletterEmail, setNewsletterEmail] = useState('')
  const [newsletterSuccess, setNewsletterSuccess] = useState(false)

  // Sync post when id changes
  useEffect(() => {
    if (post) {
      setLikeCount(post.likes)
      setIsLiked(false)
      setIsBookmarked(false)
      setComments(post.comments || [])
      setCommentSuccess(false)
    }
  }, [post])

  useEffect(() => {
    if (!post?.id) return
    axios.get(`/api/public/news/${post.id}/comments`).then((response) => {
      const saved = JSON.parse(response.data?.data || '[]')
      if (Array.isArray(saved)) setComments(saved.map((item) => ({ ...item, id: item.id || item.Id, name: item.name || item.Name, comment: item.comment || item.Comment, date: item.date || item.Date })))
    }).catch(() => {})
  }, [post?.id])

  if (!post) {
    return (
      <div className="blog-detail-page">
        <div style={{ padding: '120px 24px', textAlign: 'center' }}>
          <h2>Không tìm thấy bài viết</h2>
          <p>Bài viết bạn đang tìm kiếm không tồn tại hoặc đã bị gỡ bỏ.</p>
          <Link to="/news" className="btn-promo-book" style={{ display: 'inline-block', marginTop: 16 }}>
            Quay lại Tin Tức
          </Link>
        </div>
      </div>
    )
  }

  // Calculate prev and next posts
  const currentIndex = posts.findIndex((p) => p.id === post.id)
  const prevPost = currentIndex > 0 ? posts[currentIndex - 1] : posts[posts.length - 1]
  const nextPost = currentIndex < posts.length - 1 ? posts[currentIndex + 1] : posts[0]

  // Most read articles (sorted by views desc)
  const mostReadPosts = [...posts]
    .sort((a, b) => b.views - a.views)
    .filter((p) => p.id !== post.id)
    .slice(0, 4)

  // Related posts (same category or others, exclude current)
  const relatedPosts = posts
    .filter((p) => p.id !== post.id)
    .sort((a, b) => (a.category === post.category ? -1 : 1))
    .slice(0, 3)

  // Category counts
  const categoryCounts = (configuredPosts.length ? ['Tất cả', ...Array.from(new Set(posts.map((item) => item.category).filter(Boolean)))] : BLOG_CATEGORIES).map((cat) => {
    const count = cat === 'Tất cả' ? posts.length : posts.filter((p) => p.category === cat).length
    return { name: cat, count }
  })

  // Handlers
  const handleLikeToggle = () => {
    if (isLiked) {
      setLikeCount((prev) => prev - 1)
      setIsLiked(false)
    } else {
      setLikeCount((prev) => prev + 1)
      setIsLiked(true)
    }
  }

  const handleBookmarkToggle = () => {
    setIsBookmarked((prev) => !prev)
  }

  const handleCopyLink = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href)
      setCopiedLink(true)
      setTimeout(() => setCopiedLink(false), 2500)
    }
  }

  const handleSidebarSearchSubmit = (e) => {
    e.preventDefault()
    if (sidebarSearch.trim()) {
      history.push(`/news?search=${encodeURIComponent(sidebarSearch.trim())}`)
    }
  }

  const handleCommentSubmit = async (e) => {
    e.preventDefault()
    if (!commentForm.name.trim() || !commentForm.comment.trim()) return
    try {
      const response = await axios.post(`/api/public/news/${post.id}/comments`, {
        name: commentForm.name.trim(), email: commentForm.email.trim(), comment: commentForm.comment.trim()
      })
      const saved = response.data.data
      setComments((prev) => [{ ...saved, id: saved.id || saved.Id, name: saved.name || saved.Name, comment: saved.comment || saved.Comment, date: saved.date || saved.Date }, ...prev])
      setCommentForm({ name: '', email: '', comment: '' })
      setCommentSuccess(true)
      setTimeout(() => setCommentSuccess(false), 4000)
    } catch {
      setCommentSuccess(false)
      notify({
        type: ENotify.ERROR,
        message: 'Không thể gửi bình luận. Vui lòng thử lại.'
      })
    }
  }

  const handleNewsletterSubmit = (e) => {
    e.preventDefault()
    if (!newsletterEmail.trim()) return
    setNewsletterSuccess(true)
    setNewsletterEmail('')
    setTimeout(() => setNewsletterSuccess(false), 4000)
  }

  const scrollToSection = (e, sectionId) => {
    e.preventDefault()
    const element = document.getElementById(sectionId)
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  return (
    <div className="blog-detail-page">
      {/* ───────────────────────────────────────────────────────────
          1. HERO HEADER
          ─────────────────────────────────────────────────────────── */}
      <section
        className="blog-detail-hero"
        style={{ backgroundImage: `url(${post.image})` }}
      >
        <div className="blog-detail-hero__overlay"/>
        <div className="blog-detail-hero__container">
          <span className="blog-detail-hero__category">{post.category}</span>
          <h1 className="blog-detail-hero__title">{post.title}</h1>

          <div className="blog-detail-hero__meta">
            <div className="author-badge">
              <img src={post.authorAvatar || '/images/avatar_customer_1.jpg'} alt={post.author}/>
              <span className="author-name">{post.author}</span>
            </div>

            <span className="meta-stat">
              <FaCalendarAlt/> {post.dateDisplay}
            </span>

            <span className="meta-stat">
              <FaClock/> {post.readTime}
            </span>

            <span className="meta-stat">
              <FaEye/> {post.views.toLocaleString()} lượt xem
            </span>

            <span className="meta-stat">
              <FaHeart/> {likeCount} lượt thích
            </span>
          </div>

          <nav className="blog-detail-hero__breadcrumb" aria-label="Breadcrumb">
            <Link to="/">Trang chủ</Link>
            <span className="sep">/</span>
            <Link to="/news">Tin tức</Link>
            <span className="sep">/</span>
            <span className="current">{post.category}</span>
          </nav>
        </div>
      </section>

      {/* ───────────────────────────────────────────────────────────
          2. MAIN CONTENT & SIDEBAR
          ─────────────────────────────────────────────────────────── */}
      <div className="blog-detail-container">
        <div className="blog-detail-layout">
          {/* LEFT: ARTICLE CONTENT */}
          <article className="article-main-content">
            {/* Sapo / Lead text */}
            {post.content?.lead && (
              <div className="article-lead">
                {post.content.lead}
              </div>
            )}

            {/* Table of Contents */}
            {post.content?.sections && post.content.sections.length > 1 && (
              <div className="toc-box">
                <div
                  className="toc-box__header"
                  onClick={() => setIsTocOpen(!isTocOpen)}
                >
                  <h4>Mục lục nội dung</h4>
                  <button type="button">
                    {isTocOpen ? 'Thu gọn ▲' : 'Mở rộng ▼'}
                  </button>
                </div>
                {isTocOpen && (
                  <ul className="toc-box__list">
                    {post.content.sections.map((sec, idx) => (
                      <li key={sec.id || idx}>
                        <a
                          href={`#${sec.id}`}
                          onClick={(e) => scrollToSection(e, sec.id)}
                        >
                          {sec.heading}
                        </a>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            {/* Formatted Sections */}
            {post.content?.sections?.map((sec, idx) => (
              <section className="article-section" id={sec.id} key={sec.id || idx}>
                <h2>{sec.heading}</h2>
                <p>{sec.text}</p>

                {/* Section Image */}
                {sec.image && (
                  <>
                    <div className="article-media">
                      <img src={sec.image} alt={sec.imageCaption || sec.heading}/>
                    </div>
                    {sec.imageCaption && (
                      <div className="media-caption">{sec.imageCaption}</div>
                    )}
                  </>
                )}

                {/* Blockquote inside section */}
                {sec.quote && (
                  <div className="article-quote">
                    <p>
                      <FaQuoteLeft style={{ marginRight: 8, opacity: 0.4 }}/>
                      "{sec.quote}"
                    </p>
                    {sec.quoteAuthor && <cite>— {sec.quoteAuthor}</cite>}
                  </div>
                )}
              </section>
            ))}

            {/* Pro Tips Box */}
            {post.content?.proTips && post.content.proTips.length > 0 && (
              <div className="pro-tips-box">
                <h4>
                  <FaCheck style={{ color: '#e8a700' }}/> Lời Khuyên Từ Chuyên Gia Nghỉ Dưỡng
                </h4>
                <ul>
                  {post.content.proTips.map((tip, idx) => (
                    <li key={idx}>{tip}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Article Footer: Tags & Action Buttons */}
            <div className="article-footer-bar">
              <div className="article-tags">
                <span className="tag-label">Chủ đề:</span>
                {(post.tags || []).map((tag, idx) => (
                  <Link
                    to={`/news?search=${encodeURIComponent(tag)}`}
                    key={idx}
                    className="tag-pill"
                  >
                    #{tag}
                  </Link>
                ))}
              </div>

              <div className="article-actions">
                <button
                  type="button"
                  className={`like-btn ${isLiked ? 'active' : ''}`}
                  onClick={handleLikeToggle}
                >
                  {isLiked ? <FaHeart/> : <FaRegHeart/>}
                  <span>{likeCount}</span>
                </button>

                <button
                  type="button"
                  className={`bookmark-btn ${isBookmarked ? 'active' : ''}`}
                  onClick={handleBookmarkToggle}
                >
                  {isBookmarked ? <FaBookmark/> : <FaRegBookmark/>}
                  <span>{isBookmarked ? 'Đã lưu' : 'Lưu bài'}</span>
                </button>

                <button
                  type="button"
                  className="share-btn"
                  onClick={handleCopyLink}
                  title="Chia sẻ bài viết"
                >
                  {copiedLink ? <FaCheck/> : <FaShareAlt/>}
                  <span>{copiedLink ? 'Đã chép link!' : 'Chia sẻ'}</span>
                </button>
              </div>
            </div>

            {/* Author Bio Box */}
            <div className="author-bio-card">
              <img
                src={post.authorAvatar || '/images/avatar_customer_1.jpg'}
                alt={post.author}
              />
              <div className="bio-content">
                <h4>{post.author}</h4>
                <div className="role">{post.authorRole || 'Biên tập viên Areca Resort'}</div>
                <p>{post.authorBio || 'Chuyên viên nghiên cứu trải nghiệm khách hàng và văn hóa du lịch nghỉ dưỡng cao cấp tại Areca Resort & Spa.'}</p>
              </div>
            </div>

            {/* Previous & Next Post Navigation */}
            <div className="post-prev-next">
              {prevPost && (
                <Link to={`/news/${prevPost.id}`} className="nav-card prev-card">
                  <span className="dir">
                    <FaChevronLeft style={{ marginRight: 4 }}/> Bài viết trước
                  </span>
                  <span className="post-name">{prevPost.title}</span>
                </Link>
              )}

              {nextPost && (
                <Link to={`/news/${nextPost.id}`} className="nav-card next-card">
                  <span className="dir">
                    Bài viết tiếp theo <FaChevronRight style={{ marginLeft: 4 }}/>
                  </span>
                  <span className="post-name">{nextPost.title}</span>
                </Link>
              )}
            </div>

            {/* Comments Section */}
            <section className="comments-section" id="comments">
              <h3 className="comments-title">
                Bình luận ({comments.length})
              </h3>

              {/* Comments List */}
              {comments.length > 0
                ? (
                  <div className="comments-list">
                    {comments.map((c) => (
                      <div className="comment-item" key={c.id}>
                        <div className="comment-item__header">
                          <img src={c.avatar || '/images/avatar_customer_1.jpg'} alt={c.name}/>
                          <span className="name">{c.name}</span>
                          <span className="date">{c.date}</span>
                        </div>
                        <p className="comment-item__content">{c.comment}</p>
                      </div>
                    ))}
                  </div>
                  )
                : (
                  <p style={{ color: '#798592', fontSize: 14, marginBottom: 24 }}>
                    Chưa có bình luận nào. Hãy là người đầu tiên chia sẻ cảm nhận của bạn!
                  </p>
                  )}

              {/* Comment Submission Form */}
              <div className="comment-form-wrap">
                <h4>Gửi bình luận của bạn</h4>

                {commentSuccess && (
                  <div
                    style={{
                      background: '#dcfce7',
                      color: '#15803d',
                      padding: '10px 16px',
                      borderRadius: 8,
                      marginBottom: 16,
                      fontSize: 14,
                      fontWeight: 600,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8
                    }}
                  >
                    <FaCheck/> Cảm ơn bạn! Bình luận của bạn đã được đăng thành công.
                  </div>
                )}

                <form onSubmit={handleCommentSubmit}>
                  <div className="form-row">
                    <input
                      type="text"
                      placeholder="Họ và tên *"
                      required
                      value={commentForm.name}
                      onChange={(e) =>
                        setCommentForm({ ...commentForm, name: e.target.value })}
                    />
                    <input
                      type="email"
                      placeholder="Email (không bắt buộc)"
                      value={commentForm.email}
                      onChange={(e) =>
                        setCommentForm({ ...commentForm, email: e.target.value })}
                    />
                  </div>
                  <textarea
                    rows={4}
                    placeholder="Chia sẻ suy nghĩ của bạn về bài viết này... *"
                    required
                    value={commentForm.comment}
                    onChange={(e) =>
                      setCommentForm({ ...commentForm, comment: e.target.value })}
                  />
                  <button type="submit">
                    <FaPaperPlane style={{ marginRight: 6 }}/> Gửi bình luận
                  </button>
                </form>
              </div>
            </section>
          </article>

          {/* RIGHT: STICKY SIDEBAR */}
          <aside className="blog-detail-sidebar">
            {/* Widget 1: Search */}
            <div className="sidebar-widget">
              <h3 className="sidebar-widget__title">Tìm kiếm bài viết</h3>
              <form className="search-form" onSubmit={handleSidebarSearchSubmit}>
                <input
                  type="text"
                  placeholder="Nhập từ khóa..."
                  value={sidebarSearch}
                  onChange={(e) => setSidebarSearch(e.target.value)}
                />
                <button type="submit" aria-label="Tìm kiếm">
                  <FaSearch/>
                </button>
              </form>
            </div>

            {/* Widget 2: Categories */}
            <div className="sidebar-widget">
              <h3 className="sidebar-widget__title">Danh mục chủ đề</h3>
              <ul className="categories-list">
                {categoryCounts.map((cat) => (
                  <li key={cat.name}>
                    <Link to={cat.name === 'Tất cả' ? '/news' : `/news?category=${encodeURIComponent(cat.name)}`}>
                      <span>{cat.name}</span>
                      <span className="count">({cat.count})</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Widget 3: Most Read / Trending */}
            <div className="sidebar-widget">
              <h3 className="sidebar-widget__title">Bài viết đọc nhiều</h3>
              <div className="most-read-list">
                {mostReadPosts.map((item, idx) => (
                  <Link
                    to={`/news/${item.id}`}
                    key={item.id}
                    className="mr-item"
                  >
                    <span className="mr-rank">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <img src={item.image} alt={item.title}/>
                    <div className="mr-info">
                      <h5>{item.title}</h5>
                      <span className="views">
                        <FaEye style={{ marginRight: 4 }}/>
                        {item.views.toLocaleString()} lượt đọc
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            {/* Widget 4: Promo Booking Banner */}
            <div className="promo-banner-widget">
              <h4>Kỳ Nghỉ Trong Mơ Tại Areca Resort</h4>
              <p>
                Đặt phòng trực tiếp nhận ngay ưu đãi tới 30% và buffet sáng thượng hạng miễn phí mỗi ngày.
              </p>
              <Link to="/rooms" className="btn-promo-book">
                Xem phòng &amp; Đặt ngay
              </Link>
            </div>

            {/* Widget 5: Newsletter */}
            <div className="sidebar-widget">
              <h3 className="sidebar-widget__title">Nhận tin ưu đãi</h3>
              <p style={{ fontSize: 13, color: '#5d6d79', marginBottom: 14 }}>
                Đăng ký email để nhận thông tin ưu đãi bí mật và cẩm nang du lịch mới nhất.
              </p>
              {newsletterSuccess
                ? (
                  <div style={{ color: '#15803d', fontSize: 13, fontWeight: 600 }}>
                    <FaCheck/> Đã đăng ký thành công!
                  </div>
                  )
                : (
                  <form className="search-form" onSubmit={handleNewsletterSubmit}>
                    <input
                      type="email"
                      placeholder="Email của bạn..."
                      required
                      value={newsletterEmail}
                      onChange={(e) => setNewsletterEmail(e.target.value)}
                    />
                    <button type="submit" style={{ whiteSpace: 'nowrap', padding: '0 12px' }}>
                      Gửi
                    </button>
                  </form>
                  )}
            </div>
          </aside>
        </div>

        {/* ───────────────────────────────────────────────────────────
            3. BOTTOM: RELATED ARTICLES
            ─────────────────────────────────────────────────────────── */}
        <section className="related-posts-section">
          <div className="related-title-wrap">
            <h3>Bài Viết Liên Quan</h3>
            <div className="title-bar"/>
          </div>

          <div className="related-posts-grid">
            {relatedPosts.map((rel) => (
              <article className="related-post-card" key={rel.id}>
                <div className="card-thumb">
                  <Link to={`/news/${rel.id}`}>
                    <img src={rel.image} alt={rel.title}/>
                  </Link>
                </div>
                <div className="card-info">
                  <span className="card-cat">{rel.category}</span>
                  <h4 className="card-title">
                    <Link to={`/news/${rel.id}`} style={{ color: 'inherit', textDecoration: 'none' }}>
                      {rel.title}
                    </Link>
                  </h4>
                  <p className="card-excerpt">{rel.excerpt}</p>
                  <Link to={`/news/${rel.id}`} className="btn-read-more">
                    Đọc tiếp <FaAngleRight/>
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}
