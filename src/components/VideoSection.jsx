import { FaPlay } from 'react-icons/fa'

export default function VideoSection() {
  return (
    <section className="video-section">
      <div
        className="video-bg"
        style={{ backgroundImage: "url('/images/hotel_about.jpg')" }}
      >
        <div className="video-bg-overlay"/>
        <div className="video-content">
          <span className="section-subtitle">Xem thêm</span>
          <h2>Khám Phá Areca Resort</h2>
          <p>Trải nghiệm không gian nghỉ dưỡng tuyệt vời qua video</p>
          <a
            href="https://www.youtube.com/watch?v=XHOmBV4js_E"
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
