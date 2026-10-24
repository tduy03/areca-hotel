import { Link } from 'react-router-dom'
import { FaAngleRight } from 'react-icons/fa'
import { useEffect, useState } from 'react'
import axios from 'axios'

const posts = [
  {
    id: 1,
    image: '/images/hotel_about.jpg',
    day: '15',
    month: 'Th9 2026',
    category: 'Xu hướng',
    title: 'Xu Hướng Du Lịch Nghỉ Dưỡng 2026: Những Điểm Đến Được Yêu Thích',
    excerpt: 'Khám phá những xu hướng du lịch nghỉ dưỡng mới nhất và cách Areca Resort đáp ứng nhu cầu của du khách hiện đại...'
  },
  {
    id: 2,
    image: '/images/room_suite.jpg',
    day: '10',
    month: 'Th9 2026',
    category: 'Ưu đãi',
    title: 'Ưu Đãi Đặc Biệt Cuối Năm 2026: Giảm 40% Phòng Suite & Luxury',
    excerpt: 'Areca Resort mang đến gói nghỉ dưỡng gia đình đặc biệt với nhiều ưu đãi hấp dẫn cho kỳ nghỉ cuối năm...'
  },
  {
    id: 3,
    image: '/images/hotel_pool.jpg',
    day: '05',
    month: 'Th9 2026',
    category: 'Tin tức',
    title: 'Khai Trương Khu SPA & Wellness Mới Với Công Nghệ Hiện Đại',
    excerpt: 'Chúng tôi vui mừng thông báo khai trương khu SPA và Wellness mới với các liệu pháp trị liệu tiên tiến...'
  }
]

const formatDate = (value?: string) => {
  const date = value ? new Date(value) : null
  if (!date || Number.isNaN(date.getTime())) return { day: '', month: '' }

  return {
    day: String(date.getDate()).padStart(2, '0'),
    month: `Th${date.getMonth() + 1} ${date.getFullYear()}`
  }
}

export default function BlogSection() {
  const [configuredPosts, setConfiguredPosts] = useState<any[]>([])

  useEffect(() => {
    axios.get('/api/public/site-contents/news').then((response) => {
      const rawData = response.data?.data || '{}'
      const config = typeof rawData === 'string' ? JSON.parse(rawData) : rawData
      const publishedPosts = Array.isArray(config.posts)
        ? config.posts
          .filter((post: any) => post.status !== 'DRAFT')
          .map((post: any, index: number) => {
            const formattedDate = formatDate(post.date)
            return {
              id: post.id || post.slug || `post-${index}`,
              image: post.image || '/images/hotel_about.jpg',
              day: formattedDate.day || post.day || '',
              month: formattedDate.month || post.month || '',
              category: post.category || 'Tin tức',
              title: post.title || 'Bài viết chưa đặt tên',
              excerpt: post.excerpt || post.summary || '',
              date: post.date || ''
            }
          })
          .sort((first: any, second: any) => new Date(second.date || 0).getTime() - new Date(first.date || 0).getTime())
          .slice(0, 3)
        : []

      if (publishedPosts.length) setConfiguredPosts(publishedPosts)
    }).catch(() => {})
  }, [])

  const displayedPosts = configuredPosts.length ? configuredPosts : posts

  return (
    <section className="blog-section" id="blog">
      <div className="container">
        <div className="section-header-row">
          <div>
            <span className="section-subtitle">News &amp; Blog</span>
            <h2 className="section-title">Tin Tức &amp; Sự Kiện Mới Nhất</h2>
          </div>
          <Link to="/news" className="btn-primary">
            Xem thêm <FaAngleRight/>
          </Link>
        </div>

        <div className="blog-grid">
          {displayedPosts.map(post => (
            <article className="blog-card" key={post.id}>
              <div className="blog-image">
                <Link to={`/news/${post.id}`}>
                  <img src={post.image} alt={post.title}/>
                </Link>
                <div className="blog-date-badge">
                  <span className="date-day">{post.day}</span>
                  <span className="date-month">{post.month}</span>
                </div>
              </div>
              <div className="blog-content">
                <span className="blog-cat">{post.category}</span>
                <h3 className="blog-title">
                  <Link to={`/news/${post.id}`}>{post.title}</Link>
                </h3>
                <p className="blog-excerpt">{post.excerpt}</p>
                <Link to={`/news/${post.id}`} className="blog-read-more">
                  Chi tiết <FaAngleRight/>
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
