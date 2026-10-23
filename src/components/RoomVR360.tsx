import { useMemo, useState } from 'react'
import { Pannellum } from 'pannellum-react'
import { FaExpand, FaFilm, FaLink, FaRedo } from 'react-icons/fa'
import { formatImage } from '../utils/helpers.utils'

const IS_IMAGE_RE = /\.(jpe?g|png|webp|gif|avif|bmp)(?:[?#].*)?$/i
const IS_VIDEO_RE = /\.(mp4|webm|mov|ogv|m4v)(?:[?#].*)?$/i

const getFileLabel = (url) => {
  try {
    return decodeURIComponent(url.split('/').filter(Boolean).pop() || '')
  } catch {
    return ''
  }
}

/**
 * Trình xem VR360 cho trang người dùng.
 * Hỗ trợ: ảnh panorama (Pannellum 360°), video 360, file HTML / link nhúng ngoài.
 * `source` có thể là 1 URL hoặc nhiều URL phân tách bằng dấu xuống dòng (\n).
 */
export default function RoomVR360({ source, roomName, height = 460 }) {
  const urls = useMemo(
    () =>
      (source || '')
        .split('\n')
        .map((u) => u.trim())
        .filter(Boolean),
    [source]
  )

  const [activeIndex, setActiveIndex] = useState(0)
  const [reloadKey, setReloadKey] = useState(0)
  const [loadError, setLoadError] = useState(false)

  if (urls.length === 0) return null

  const currentIndex = Math.min(activeIndex, urls.length - 1)
  const currentUrl = urls[currentIndex]
  const isImage = IS_IMAGE_RE.test(currentUrl)
  const isVideo = IS_VIDEO_RE.test(currentUrl)
  const viewerHeight = height || 460

  const handleSelect = (idx) => {
    setActiveIndex(idx)
    setLoadError(false)
  }

  const renderViewer = () => {
    if (loadError) {
      return (
        <div className="room-vr360__fallback">
          <FaLink style={{ fontSize: 28, color: '#94a3b8' }}/>
          <p>Không thể tải nội dung VR360.</p>
          <button
            type="button"
            className="room-vr360__fallback-retry"
            onClick={() => {
              setLoadError(false)
              setReloadKey((k) => k + 1)
            }}
          >
            <FaRedo/> Thử lại
          </button>
          <a
            href={formatImage(currentUrl)}
            target="_blank"
            rel="noreferrer"
            className="room-vr360__fallback-open"
          >
            Mở trong tab mới
          </a>
        </div>
      )
    }

    if (isImage) {
      return (
        <Pannellum
          key={`${currentIndex}-${reloadKey}`}
          width="100%"
          height={`${viewerHeight}px`}
          image={formatImage(currentUrl)}
          pitch={0}
          yaw={0}
          hfov={110}
          minHfov={30}
          maxHfov={150}
          autoLoad
          autoRotate={-6}
          compass={false}
          showZoomCtrl
          showFullscreenCtrl
          onError={() => setLoadError(true)}
        />
      )
    }

    if (isVideo) {
      return (
        <video
          key={`${currentIndex}-${reloadKey}`}
          src={formatImage(currentUrl)}
          controls
          autoPlay
          muted
          loop
          playsInline
          style={{ width: '100%', height: viewerHeight, objectFit: 'contain', background: '#000' }}
          onError={() => setLoadError(true)}
        />
      )
    }

    // File HTML / link nhúng (vd: tour Kuula, Matterport...)
    return (
      <iframe
        key={`${currentIndex}-${reloadKey}`}
        src={formatImage(currentUrl)}
        title={`VR360 - ${roomName || 'Phòng'}`}
        allowFullScreen
        loading="lazy"
        style={{ width: '100%', height: viewerHeight, border: 0, display: 'block' }}
        onError={() => setLoadError(true)}
      />
    )
  }

  return (
    <div className="room-vr360">
      <div className="room-vr360__frame">
        {renderViewer()}
        <span className="room-vr360__hint">
          <FaExpand/> Kéo để xoay 360° — cuộn để phóng to
        </span>
      </div>

      {urls.length > 1 && (
        <div className="room-vr360__thumbs">
          {urls.map((url, idx) => {
            const img = IS_IMAGE_RE.test(url)
            const vid = IS_VIDEO_RE.test(url)
            return (
              <button
                key={idx}
                type="button"
                className={`room-vr360__thumb ${idx === currentIndex ? 'active' : ''}`}
                onClick={() => handleSelect(idx)}
                title={getFileLabel(url) || `VR360 ${idx + 1}`}
              >
                {img
                  ? (
                    <img src={formatImage(url)} alt={`VR360 ${idx + 1}`}/>
                    )
                  : (
                    <span className="room-vr360__thumb-icon">
                      {vid ? <FaFilm/> : <FaLink/>}
                    </span>
                    )}
                <span className="room-vr360__thumb-label">
                  {getFileLabel(url) || `VR360 ${idx + 1}`}
                </span>
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
