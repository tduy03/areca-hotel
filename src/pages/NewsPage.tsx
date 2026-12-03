import { useState, useMemo, useEffect } from 'react'
import axios from 'axios'
import { Link } from 'react-router-dom'
import {
  FaSearch, FaCalendarAlt, FaClock, FaEye, FaFire, FaTag,
  FaChevronRight, FaChevronLeft, FaArrowRight, FaTimes,
  FaNewspaper, FaRegBookmark, FaBookmark, FaShare, FaRegHeart, FaHeart
} from 'react-icons/fa'

// ─────────────────────────────────────────────
//  DATA
// ─────────────────────────────────────────────
const CATEGORIES = ['Tất cả', 'Tin tức', 'Ưu đãi', 'Sự kiện', 'Xu hướng', 'Ẩm thực', 'Trải nghiệm']

const ALL_POSTS = [
  {
    id: 1,
    image: '/images/hotel_about.jpg',
    category: 'Xu hướng',
    title: 'Xu Hướng Du Lịch Nghỉ Dưỡng 2026: Những Điểm Đến Được Yêu Thích',
    excerpt: 'Khám phá những xu hướng du lịch nghỉ dưỡng mới nhất năm 2026 và cách Areca Resort đáp ứng nhu cầu của du khách hiện đại với không gian xanh và dịch vụ đẳng cấp quốc tế.',
    author: 'Nguyễn Hương',
    authorAvatar: '/images/hotel_about.jpg',
    date: '2026-09-15',
    dateDisplay: '15 Tháng 9, 2026',
    readTime: '5 phút',
    views: 4821,
    likes: 312,
    featured: true,
    tags: ['du lịch', 'nghỉ dưỡng', '2026']
  },
  {
    id: 2,
    image: '/images/room_suite.jpg',
    category: 'Ưu đãi',
    title: 'Ưu Đãi Đặc Biệt Cuối Năm 2026: Giảm 40% Phòng Suite & Luxury',
    excerpt: 'Areca Resort mang đến gói nghỉ dưỡng gia đình đặc biệt với nhiều ưu đãi hấp dẫn cho kỳ nghỉ cuối năm, bao gồm bữa sáng miễn phí và vé vui chơi cho trẻ em.',
    author: 'Trần Minh',
    authorAvatar: '/images/hotel_pool.jpg',
    date: '2026-09-10',
    dateDisplay: '10 Tháng 9, 2026',
    readTime: '4 phút',
    views: 6103,
    likes: 487,
    featured: false,
    tags: ['ưu đãi', 'phòng suite', 'giảm giá']
  },
  {
    id: 3,
    image: '/images/hotel_pool.jpg',
    category: 'Tin tức',
    title: 'Khai Trương Khu SPA & Wellness Mới Với Công Nghệ Hiện Đại',
    excerpt: 'Chúng tôi vui mừng thông báo khai trương khu SPA và Wellness mới với các liệu pháp trị liệu tiên tiến, hồ tắm khoáng thiên nhiên và phòng nghỉ riêng tư.',
    author: 'Lê Thu Hà',
    authorAvatar: '/images/hotel_about.jpg',
    date: '2026-09-05',
    dateDisplay: '05 Tháng 9, 2026',
    readTime: '3 phút',
    views: 3298,
    likes: 215,
    featured: false,
    tags: ['spa', 'wellness', 'khai trương']
  },
  {
    id: 4,
    image: '/images/service_restaurant.jpg',
    category: 'Ẩm thực',
    title: 'Menu Mùa Thu 2026: Hành Trình Vị Giác Từ Đặc Sản Địa Phương',
    excerpt: 'Nhà hàng Areca giới thiệu thực đơn mùa thu đặc sắc với hơn 50 món ăn được lấy cảm hứng từ ẩm thực Hội An truyền thống, kết hợp tinh tế với phong cách hiện đại.',
    author: 'Phạm Gia Bảo',
    authorAvatar: '/images/hotel_pool.jpg',
    date: '2026-08-28',
    dateDisplay: '28 Tháng 8, 2026',
    readTime: '6 phút',
    views: 5412,
    likes: 398,
    featured: false,
    tags: ['ẩm thực', 'nhà hàng', 'mùa thu']
  },
  {
    id: 5,
    image: '/images/room_superior.jpg',
    category: 'Sự kiện',
    title: 'Lễ Hội Ánh Sáng Thu Đông 2026 Tại Areca Resort',
    excerpt: 'Areca Resort tổ chức Lễ hội Ánh sáng Thu Đông thường niên với hàng nghìn đèn lồng, màn trình diễn ánh sáng nghệ thuật và chương trình âm nhạc live ngoài trời.',
    author: 'Nguyễn Hương',
    authorAvatar: '/images/hotel_about.jpg',
    date: '2026-08-20',
    dateDisplay: '20 Tháng 8, 2026',
    readTime: '4 phút',
    views: 7891,
    likes: 612,
    featured: false,
    tags: ['lễ hội', 'sự kiện', 'ánh sáng']
  },
  {
    id: 6,
    image: '/images/hotel_exterior.jpg',
    category: 'Trải nghiệm',
    title: 'Trải Nghiệm Kayak & Lặn Biển Cùng Chuyên Gia Tại Vùng Biển Cù Lao Chàm',
    excerpt: 'Chương trình khám phá đại dương độc quyền của Areca Resort đưa du khách đến vùng biển Cù Lao Chàm – khu bảo tồn biển UNESCO với hệ sinh thái san hô đa dạng bậc nhất Việt Nam.',
    author: 'Trần Minh',
    authorAvatar: '/images/hotel_pool.jpg',
    date: '2026-08-12',
    dateDisplay: '12 Tháng 8, 2026',
    readTime: '7 phút',
    views: 4102,
    likes: 276,
    featured: false,
    tags: ['trải nghiệm', 'biển', 'kayak']
  },
  {
    id: 7,
    image: '/images/service_spa.jpg',
    category: 'Ưu đãi',
    title: 'Flash Sale 48H: Trải Nghiệm Spa 5 Sao Với Giá Ưu Đãi Đặc Biệt',
    excerpt: 'Chỉ trong 48 giờ, đặt gói Spa Signature trọn ngày với mức giá giảm 50% — bao gồm massage trị liệu, tắm khoáng, xông hơi và bữa trưa nhẹ tại poolside.',
    author: 'Lê Thu Hà',
    authorAvatar: '/images/hotel_about.jpg',
    date: '2026-08-05',
    dateDisplay: '05 Tháng 8, 2026',
    readTime: '3 phút',
    views: 9234,
    likes: 743,
    featured: false,
    tags: ['flash sale', 'spa', 'ưu đãi']
  },
  {
    id: 8,
    image: '/images/room_luxury.jpg',
    category: 'Tin tức',
    title: 'Areca Resort Nhận Giải Thưởng "Resort 5 Sao Xuất Sắc Nhất Miền Trung" 2026',
    excerpt: 'Tại lễ trao giải Vietnam Tourism Awards 2026, Areca Resort vinh dự nhận danh hiệu Resort 5 Sao Xuất Sắc Nhất khu vực miền Trung lần thứ ba liên tiếp.',
    author: 'Phạm Gia Bảo',
    authorAvatar: '/images/hotel_pool.jpg',
    date: '2026-07-28',
    dateDisplay: '28 Tháng 7, 2026',
    readTime: '5 phút',
    views: 11203,
    likes: 891,
    featured: false,
    tags: ['giải thưởng', 'tin tức', '5 sao']
  },
  {
    id: 9,
    image: '/images/room_deluxe.jpg',
    category: 'Trải nghiệm',
    title: 'Yoga Buổi Sáng Với Cảnh Bình Minh Trên Biển – Gói Wellness Mới',
    excerpt: 'Bắt đầu ngày mới với buổi Yoga và thiền định ngoài trời, nhìn ra biển xanh bình yên. Gói Wellness Morning tại Areca Resort là lựa chọn hoàn hảo để tái tạo năng lượng.',
    author: 'Nguyễn Hương',
    authorAvatar: '/images/hotel_about.jpg',
    date: '2026-07-18',
    dateDisplay: '18 Tháng 7, 2026',
    readTime: '4 phút',
    views: 3876,
    likes: 254,
    featured: false,
    tags: ['yoga', 'wellness', 'buổi sáng']
  }
]

const POSTS_PER_PAGE = 6

// ─────────────────────────────────────────────
//  Helper: fallback image
// ─────────────────────────────────────────────
function PostImg({ src, alt, className }: any) {
  const [err, setErr] = useState(false)
  const gradients = [
    'linear-gradient(135deg,#173D2D,#e8a700)',
    'linear-gradient(135deg,#0f291e,#f5c842)',
    'linear-gradient(135deg,#0A0807,#173D2D)',
    'linear-gradient(135deg,#e8a700,#173D2D)'
  ]
  const g = gradients[src.length % gradients.length]
  return err
    ? <div className={`np-img-fallback ${className || ''}`} style={{ background: g }}><FaNewspaper/></div>
    : <img src={src} alt={alt} className={className} onError={() => setErr(true)}/>
}

// ─────────────────────────────────────────────
//  Featured hero card (post #1)
// ─────────────────────────────────────────────
function FeaturedCard({ post }) {
  const [liked, setLiked] = useState(false)
  const [saved, setSaved] = useState(false)
  return (
    <article className="np-featured-card">
      <div className="np-featured-img">
        <PostImg src={post.image} alt={post.title}/>
        <div className="np-featured-overlay"/>
        <span className="np-badge np-badge--featured">Nổi bật</span>
        <span className="np-badge np-badge--cat">{post.category}</span>
      </div>
      <div className="np-featured-body">
        <div className="np-post-meta">
          <span><FaCalendarAlt/> {post.dateDisplay}</span>
          <span><FaClock/> {post.readTime} đọc</span>
          <span><FaEye/> {post.views.toLocaleString()}</span>
        </div>
        <h2 className="np-featured-title">
          <Link to={`/news/${post.id}`}>{post.title}</Link>
        </h2>
        <p className="np-featured-excerpt">{post.excerpt}</p>
        <div className="np-featured-footer">
          <div className="np-author">
            <PostImg src={post.authorAvatar} alt={post.author} className="np-author-avatar"/>
            <span>{post.author}</span>
          </div>
          <div className="np-post-actions">
            <button className={`np-action-btn ${liked ? 'active' : ''}`} onClick={() => setLiked(l => !l)} title="Thích">
              {liked ? <FaHeart/> : <FaRegHeart/>}
            </button>
            <button className={`np-action-btn ${saved ? 'active' : ''}`} onClick={() => setSaved(s => !s)} title="Lưu">
              {saved ? <FaBookmark/> : <FaRegBookmark/>}
            </button>
            <button className="np-action-btn" title="Chia sẻ"><FaShare/></button>
            <Link to={`/news/${post.id}`} className="np-read-btn">
              Đọc bài <FaArrowRight/>
            </Link>
          </div>
        </div>
      </div>
    </article>
  )
}

// ─────────────────────────────────────────────
//  Regular post card
// ─────────────────────────────────────────────
function PostCard({ post }) {
  const [liked, setLiked] = useState(false)
  const [saved, setSaved] = useState(false)
  return (
    <article className="np-post-card">
      <div className="np-post-img-wrap">
        <PostImg src={post.image} alt={post.title} className="np-post-thumb"/>
        <span className="np-badge np-badge--cat np-badge--sm">{post.category}</span>
      </div>
      <div className="np-post-body">
        <div className="np-post-meta np-post-meta--sm">
          <span><FaCalendarAlt/> {post.dateDisplay}</span>
          <span><FaClock/> {post.readTime}</span>
          <span><FaEye/> {post.views.toLocaleString()}</span>
        </div>
        <h3 className="np-post-title">
          <Link to={`/news/${post.id}`}>{post.title}</Link>
        </h3>
        <p className="np-post-excerpt">{post.excerpt}</p>
        <div className="np-post-footer">
          <div className="np-author np-author--sm">
            <PostImg src={post.authorAvatar} alt={post.author} className="np-author-avatar np-author-avatar--sm"/>
            <span>{post.author}</span>
          </div>
          <div className="np-card-actions">
            <button className={`np-action-btn ${liked ? 'active' : ''}`} onClick={() => setLiked(l => !l)}>
              {liked ? <FaHeart/> : <FaRegHeart/>} {post.likes + (liked ? 1 : 0)}
            </button>
            <button className={`np-action-btn ${saved ? 'active' : ''}`} onClick={() => setSaved(s => !s)}>
              {saved ? <FaBookmark/> : <FaRegBookmark/>}
            </button>
          </div>
        </div>
      </div>
    </article>
  )
}

// ─────────────────────────────────────────────
//  Sidebar: Most Read
// ─────────────────────────────────────────────
function MostReadCard({ post, rank }) {
  return (
    <div className="np-mr-item">
      <span className="np-mr-rank">{String(rank).padStart(2, '0')}</span>
      <div className="np-mr-img">
        <PostImg src={post.image} alt={post.title}/>
      </div>
      <div className="np-mr-body">
        <span className="np-mr-cat">{post.category}</span>
        <h4><Link to={`/news/${post.id}`}>{post.title}</Link></h4>
        <span className="np-mr-meta"><FaEye/> {post.views.toLocaleString()} lượt đọc</span>
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────
//  Main Page
// ─────────────────────────────────────────────
export default function NewsPage() {
  const [configuredPosts, setConfiguredPosts] = useState<any[]>([])
  useEffect(() => {
    axios.get('/api/public/site-contents/news').then((response) => {
      const config = JSON.parse(response.data?.data || '{}')
      const published = (config.posts || []).filter((post) => post.status !== 'DRAFT').map((post, index) => ({
        ...post,
        id: post.id || post.slug || `post-${index}`,
        image: post.image || '/images/hotel_about.jpg',
        author: post.author || 'Areca Resort',
        authorAvatar: post.authorAvatar || '/images/avatar_customer_1.jpg',
        date: post.date || new Date().toISOString().slice(0, 10),
        dateDisplay: post.dateDisplay || post.date || '',
        readTime: post.readTime || '5 phút',
        views: Number(post.views || 0),
        likes: Number(post.likes || 0),
        tags: post.tags || [],
        featured: post.featured === 'YES' || post.featured === true
      }))
      if (published.length) setConfiguredPosts(published)
    }).catch(() => {})
  }, [])
  const posts = configuredPosts.length ? configuredPosts : ALL_POSTS
  const categories = ['Tất cả', ...Array.from(new Set(posts.map((post) => post.category).filter(Boolean)))]
  const [search, setSearch] = useState('')
  const [activeCategory, setActiveCategory] = useState('Tất cả')
  const [page, setPage] = useState(1)
  const [sortBy, setSortBy] = useState('newest') // 'newest' | 'popular'

  const mostRead = useMemo(() =>
    [...posts].sort((a, b) => b.views - a.views).slice(0, 5),
  [posts]
  )

  const latestPosts = useMemo(() =>
    [...posts].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 4),
  [posts]
  )

  const filtered = useMemo(() => {
    let result = posts.filter(p => {
      const matchCat = activeCategory === 'Tất cả' || p.category === activeCategory
      const q = search.toLowerCase()
      const matchSearch = !q || p.title.toLowerCase().includes(q) ||
        p.excerpt.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.tags.some(t => t.includes(q))
      return matchCat && matchSearch
    })
    if (sortBy === 'popular') result = [...result].sort((a, b) => b.views - a.views)
    else result = [...result].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    return result
  }, [search, activeCategory, sortBy, posts])

  const totalPages = Math.ceil(filtered.length / POSTS_PER_PAGE)
  const paginated = filtered.slice((page - 1) * POSTS_PER_PAGE, page * POSTS_PER_PAGE)

  const featured = posts.find(p => p.featured)

  const handleCategoryChange = (cat) => {
    setActiveCategory(cat)
    setPage(1)
  }

  const handleSearch = (e) => {
    setSearch(e.target.value)
    setPage(1)
  }

  return (
    <div className="news-page">

      {/* ── Hero ── */}
      <section className="np-hero">
        <div className="np-hero-overlay"/>
        <div className="np-hero-content">
          <span className="section-subtitle">Areca Resort</span>
          <h1 className="np-hero-title">Tin Tức & Sự Kiện</h1>
          <p className="np-hero-desc">Cập nhật những thông tin mới nhất về khách sạn, ưu đãi hấp dẫn và xu hướng du lịch nghỉ dưỡng</p>

          {/* Hero search */}
          <div className="np-hero-search">
            <FaSearch className="np-hero-search-icon"/>
            <input
              id="news-search-hero"
              type="text"
              placeholder="Tìm kiếm bài viết, chủ đề..."
              value={search}
              onChange={handleSearch}
            />
            {search && (
              <button className="np-hero-search-clear" onClick={() => { setSearch(''); setPage(1) }}>
                <FaTimes/>
              </button>
            )}
          </div>
        </div>
        {/* <div className="np-hero-wave">
          <svg viewBox="0 0 1440 80" preserveAspectRatio="none"><path d="M0,80 L1440,80 L1440,20 C1080,80 360,0 0,60Z" fill="#fff"/></svg>
        </div> */}
      </section>

      {/* ── Stats bar ── */}
      <div className="np-stats-bar">
        <div className="container">
          {[
            { num: posts.length, label: 'Bài viết' },
            { num: categories.length - 1, label: 'Danh mục' },
            { num: '28K+', label: 'Lượt đọc' },
            { num: '4K+', label: 'Lượt thích' }
          ].map(s => (
            <div key={s.label} className="np-stat">
              <span className="np-stat-num">{typeof s.num === 'number' ? `${s.num}+` : s.num}</span>
              <span className="np-stat-label">{s.label}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="container np-layout">

        {/* ══════════════════════════════
            LEFT: main content
            ══════════════════════════════ */}
        <main className="np-main">

          {/* Featured post */}
          {featured && !search && activeCategory === 'Tất cả' && (
            <div className="np-featured-section">
              <div className="np-section-label">
                <FaFire className="np-section-label-icon"/>
                <span>Bài viết nổi bật</span>
              </div>
              <FeaturedCard post={featured}/>
            </div>
          )}

          {/* Latest posts horizontal scroll (only when no filter/search) */}
          {!search && activeCategory === 'Tất cả' && sortBy === 'newest' && (
            <div className="np-latest-section">
              <div className="np-section-label">
                <FaCalendarAlt className="np-section-label-icon"/>
                <span>Bài viết mới nhất</span>
              </div>
              <div className="np-latest-scroll">
                {latestPosts.map(post => (
                  <div key={post.id} className="np-latest-card">
                    <div className="np-latest-img">
                      <PostImg src={post.image} alt={post.title}/>
                      <span className="np-badge np-badge--cat np-badge--sm">{post.category}</span>
                    </div>
                    <div className="np-latest-body">
                      <span className="np-latest-date"><FaCalendarAlt/> {post.dateDisplay}</span>
                      <h4><Link to={`/news/${post.id}`}>{post.title}</Link></h4>
                      <span className="np-latest-meta"><FaEye/> {post.views.toLocaleString()} · <FaClock/> {post.readTime}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Filter bar */}
          <div className="np-filter-bar">
            <div className="np-categories">
              {categories.map(cat => (
                <button
                  key={cat}
                  id={`cat-${cat.replace(/\s+/g, '-')}`}
                  className={`np-cat-btn ${activeCategory === cat ? 'active' : ''}`}
                  onClick={() => handleCategoryChange(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="np-sort">
              <label htmlFor="news-sort">Sắp xếp:</label>
              <select
                id="news-sort"
                value={sortBy}
                onChange={e => { setSortBy(e.target.value); setPage(1) }}
              >
                <option value="newest">Mới nhất</option>
                <option value="popular">Xem nhiều nhất</option>
              </select>
            </div>
          </div>

          {/* Results info */}
          <div className="np-results-info">
            {search
              ? <span>Tìm thấy <strong>{filtered.length}</strong> kết quả cho "<em>{search}</em>"</span>
              : <span>Hiển thị <strong>{paginated.length}</strong> / <strong>{filtered.length}</strong> bài viết</span>}
          </div>

          {/* Posts grid */}
          {paginated.length === 0
            ? (
              <div className="np-empty">
                <FaNewspaper/>
                <h3>Không tìm thấy bài viết</h3>
                <p>Thử tìm kiếm với từ khóa khác hoặc chọn danh mục khác.</p>
                <button className="np-empty-reset" onClick={() => { setSearch(''); setActiveCategory('Tất cả'); setPage(1) }}>
                  Xem tất cả bài viết
                </button>
              </div>
              )
            : (
              <div className="np-posts-grid">
                {paginated.map(post => <PostCard key={post.id} post={post}/>)}
              </div>
              )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="np-pagination">
              <button
                className="np-page-btn np-page-btn--arrow"
                disabled={page === 1}
                onClick={() => setPage(p => p - 1)}
              >
                <FaChevronLeft/>
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(n => (
                <button
                  key={n}
                  id={`page-${n}`}
                  className={`np-page-btn ${page === n ? 'active' : ''}`}
                  onClick={() => setPage(n)}
                >
                  {n}
                </button>
              ))}
              <button
                className="np-page-btn np-page-btn--arrow"
                disabled={page === totalPages}
                onClick={() => setPage(p => p + 1)}
              >
                <FaChevronRight/>
              </button>
            </div>
          )}
        </main>

        {/* ══════════════════════════════
            RIGHT: Sidebar
            ══════════════════════════════ */}
        <aside className="np-sidebar">

          {/* Search box in sidebar */}
          <div className="np-sidebar-search">
            <h3 className="np-sidebar-title">Tìm kiếm</h3>
            <div className="np-sidebar-search-box">
              <FaSearch/>
              <input
                id="news-search-sidebar"
                type="text"
                placeholder="Nhập từ khóa..."
                value={search}
                onChange={handleSearch}
              />
              {search && <button onClick={() => { setSearch(''); setPage(1) }}><FaTimes/></button>}
            </div>
          </div>

          {/* Most read */}
          <div className="np-sidebar-widget">
            <h3 className="np-sidebar-title">
              <FaFire className="np-sidebar-title-icon"/> Đọc nhiều nhất
            </h3>
            <div className="np-mr-list">
              {mostRead.map((post, i) => (
                <MostReadCard key={post.id} post={post} rank={i + 1}/>
              ))}
            </div>
          </div>

          {/* Categories list */}
          <div className="np-sidebar-widget">
            <h3 className="np-sidebar-title">
              <FaTag className="np-sidebar-title-icon"/> Danh mục
            </h3>
            <ul className="np-cat-list">
              {CATEGORIES.filter(c => c !== 'Tất cả').map(cat => {
                const count = posts.filter(p => p.category === cat).length
                return (
                  <li key={cat}>
                    <button
                      className={`np-cat-list-btn ${activeCategory === cat ? 'active' : ''}`}
                      onClick={() => handleCategoryChange(cat)}
                    >
                      <FaChevronRight className="np-cat-arrow"/>
                      {cat}
                      <span className="np-cat-count">{count}</span>
                    </button>
                  </li>
                )
              })}
            </ul>
          </div>

          {/* Tags cloud */}
          <div className="np-sidebar-widget">
            <h3 className="np-sidebar-title">
              <FaTag className="np-sidebar-title-icon"/> Tags phổ biến
            </h3>
            <div className="np-tags-cloud">
              {Array.from(new Set(posts.flatMap(p => p.tags))).map(tag => (
                <button
                  key={tag}
                  className="np-tag-btn"
                  onClick={() => { setSearch(tag); setPage(1) }}
                >
                  #{tag}
                </button>
              ))}
            </div>
          </div>

          {/* Newsletter CTA */}
          <div className="np-newsletter">
            <div className="np-newsletter-icon">✉️</div>
            <h3>Nhận tin mới nhất</h3>
            <p>Đăng ký để không bỏ lỡ những ưu đãi và tin tức hấp dẫn từ Areca Resort.</p>
            <div className="np-newsletter-form">
              <input id="newsletter-email" type="email" placeholder="Email của bạn"/>
              <button id="newsletter-submit">Đăng ký</button>
            </div>
          </div>
        </aside>
      </div>
    </div>
  )
}
