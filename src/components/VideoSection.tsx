import { FaPlay } from 'react-icons/fa'
import { useEffect, useState } from 'react'
import axios from 'axios'

export default function VideoSection() {
  const [video, setVideo] = useState<any>({})
  useEffect(() => { axios.get('/api/public/site-contents/home').then((response) => setVideo(JSON.parse(response.data?.data || '{}').video || {})).catch(() => {}) }, [])
  return (
    <section className="video-section">
      <div
        className="video-bg"
        style={{ backgroundImage: `url('${video.background || '/images/hotel_about.jpg'}')` }}
      >
        <div className="video-bg-overlay"/>
        <div className="video-content">
          <span className="section-subtitle">{video.eyebrow || 'Xem thêm'}</span>
          <h2>{video.title || 'Khám Phá Areca Resort'}</h2>
          <p>{video.description || 'Trải nghiệm không gian nghỉ dưỡng tuyệt vời qua video'}</p>
          <a
            href={video.url || 'https://www.youtube.com/watch?v=XHOmBV4js_E'}
            target="_blank"
            rel="noreferrer"
            className="video-play-btn"
            aria-label="Play video"
          >
            <FaPlay/>
          </a>
        </div>
      </div>
    </section>
  )
}
