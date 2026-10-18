import { FC } from 'react'
import { Button } from 'antd'
import { FileOutlined } from '@ant-design/icons'
import { formatImage } from 'src/utils/helpers.utils'

const IS_IMAGE_RE = /\.(jpe?g|png|webp|gif|avif|bmp)(?:[?#].*)?$/i
const IS_VIDEO_RE = /\.(mp4|webm|mov|ogv|m4v)(?:[?#].*)?$/i

interface VR360ViewerProps {
  url: string
  height?: number
  index?: number
}

const VR360Viewer: FC<VR360ViewerProps> = ({ url, height = 260, index }) => {
  const src = formatImage(url)
  const isImage = IS_IMAGE_RE.test(url)
  const isVideo = IS_VIDEO_RE.test(url)

  if (!src) return null

  if (isVideo) {
    return (
      <div
        style={{
          position: 'relative',
          height,
          borderRadius: 8,
          overflow: 'hidden',
          border: '1px solid #eee',
          background: '#000'
        }}
      >
        <video
          src={src}
          autoPlay
          muted
          loop
          controls
          playsInline
          style={{ width: '100%', height: '100%', objectFit: 'contain' }}
        />
        <div
          style={{
            position: 'absolute',
            top: 8,
            left: 8,
            background: 'rgba(0,0,0,0.55)',
            color: '#fff',
            fontSize: 11,
            fontWeight: 600,
            padding: '3px 10px',
            borderRadius: 14,
            pointerEvents: 'none'
          }}
        >
          VR360{index ? ` #${index}` : ''}
        </div>
      </div>
    )
  }

  if (isImage) {
    return (
      <div
        style={{
          position: 'relative',
          height,
          borderRadius: 8,
          overflow: 'hidden',
          border: '1px solid #eee',
          background: '#000'
        }}
      >
        <img
          src={src}
          alt="VR360"
          style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
        />
        <div
          style={{
            position: 'absolute',
            top: 8,
            left: 8,
            background: 'rgba(0,0,0,0.55)',
            color: '#fff',
            fontSize: 11,
            fontWeight: 600,
            padding: '3px 10px',
            borderRadius: 14,
            pointerEvents: 'none'
          }}
        >
          VR360{index ? ` #${index}` : ''}
        </div>
      </div>
    )
  }

  return (
    <div
      onClick={() => window.open(src, '_blank')}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        height,
        padding: '0 14px',
        border: '1px dashed #d9d9d9',
        borderRadius: 8,
        background: '#fafafa',
        cursor: 'pointer'
      }}
    >
      <span style={{ fontSize: 26, flexShrink: 0 }}>
        <FileOutlined style={{ color: '#1677ff' }}/>
      </span>
      <div style={{ flex: 1, overflow: 'hidden' }}>
        <div style={{ fontSize: 13, fontWeight: 600, color: '#333' }}>
          File VR360{index ? ` #${index}` : ''}
        </div>
        <div
          style={{
            fontSize: 11,
            color: '#888',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap'
          }}
        >
          {src}
        </div>
      </div>
      <Button size="small">Mở file</Button>
    </div>
  )
}

export default VR360Viewer
