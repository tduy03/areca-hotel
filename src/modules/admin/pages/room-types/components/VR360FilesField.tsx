import { useRef, useState } from 'react'
import {
  DeleteOutlined,
  EyeOutlined,
  FileOutlined,
  UploadOutlined,
  VideoCameraOutlined
} from '@ant-design/icons'
import { App, Image, Modal, Progress, Spin, Tooltip } from 'antd'
import { formatImage } from 'src/utils/helpers.utils'
import { UploadApi } from '../api/room-type.api'
import VR360Viewer from './VR360Viewer'

/** Max file size in bytes — 100 MB */
const MAX_FILE_BYTES = 100 * 1024 * 1024

const ACCEPTED = '.mp4,.webm,.mov,.ogv,.html,.htm,.zip,.jpg,.jpeg,.png,.webp,.gif'

const IS_IMAGE_RE = /\.(jpe?g|png|webp|gif|avif|bmp)(?:[?#].*)?$/i
const IS_VIDEO_RE = /\.(mp4|webm|mov|ogv|m4v)(?:[?#].*)?$/i

const getLabel = (url: string) => {
  try {
    return url.split('/').filter(Boolean).pop() || url
  } catch {
    return url
  }
}

interface VR360FilesFieldProps {
  /** newline-separated URLs stored in the single vr360Url field */
  value?: string | null
  onChange?: (value: string | null) => void
}

const VR360FilesField = ({ value, onChange }: VR360FilesFieldProps) => {
  const { message } = App.useApp()
  const inputRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)
  const [progress, setProgress] = useState(0)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)

  const urls: string[] = (value || '')
    .split('\n')
    .map((u) => u.trim())
    .filter(Boolean)

  const emit = (next: string[]) => {
    onChange?.(next.length > 0 ? next.join('\n') : null)
  }

  const handleFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return

    const files = Array.from(fileList)

    const oversized = files.find((f) => f.size > MAX_FILE_BYTES)
    if (oversized) {
      message.error(`File "${oversized.name}" vượt quá giới hạn 100 MB`)
      return
    }

    try {
      setUploading(true)
      setProgress(10)

      const res = await UploadApi.uploadVr360Files(files)
      setProgress(90)

      if (res.data.status === 200 && Array.isArray(res.data.data)) {
        const newUrls = res.data.data as string[]
        emit([...urls, ...newUrls])
        message.success(`Đã upload ${newUrls.length} file`)
      } else {
        message.error(res.data.message || 'Upload thất bại')
      }
    } catch (err: any) {
      message.error(err?.response?.data?.message || 'Upload thất bại')
    } finally {
      setUploading(false)
      setProgress(0)
      if (inputRef.current) inputRef.current.value = ''
    }
  }

  const handleRemove = (index: number) => {
    const next = urls.filter((_, i) => i !== index)
    emit(next)
    if (previewUrl && previewUrl === urls[index]) setPreviewUrl(null)
  }

  return (
    <div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
        {urls.map((url, index) => {
          const isImage = IS_IMAGE_RE.test(url)
          const isVideo = IS_VIDEO_RE.test(url)

          return (
            <div key={index} style={{ position: 'relative', width: 132, height: 84 }}>
              <Tooltip title="Xem tham quan VR360">
                <div
                  style={{
                    width: 132,
                    height: 84,
                    borderRadius: 6,
                    overflow: 'hidden',
                    border: '1px solid #eeeeee',
                    background: '#fafafa',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                  onClick={() => setPreviewUrl(url)}
                >
                  {isImage
                    ? (
                      <Image
                        src={formatImage(url)}
                        width={132}
                        height={84}
                        preview={false}
                        style={{ objectFit: 'cover', display: 'block' }}
                      />
                      )
                    : (
                      <div style={{ textAlign: 'center', padding: '0 8px' }}>
                        <span style={{ fontSize: 30, display: 'block' }}>
                          {isVideo
                            ? <VideoCameraOutlined style={{ color: '#1677ff' }}/>
                            : <FileOutlined style={{ color: '#13c2c2' }}/>}
                        </span>
                        <span
                          style={{
                            display: 'block',
                            fontSize: 11,
                            color: '#666',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                            maxWidth: 116,
                            marginTop: 4
                          }}
                        >
                          {getLabel(url)}
                        </span>
                      </div>
                      )}
                </div>
              </Tooltip>

              <div
                style={{
                  position: 'absolute',
                  top: 4,
                  left: 4,
                  background: 'rgba(0,0,0,0.45)',
                  borderRadius: 4,
                  width: 22,
                  height: 22,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
                onClick={() => setPreviewUrl(url)}
              >
                <Tooltip title="Xem tham quan VR360">
                  <EyeOutlined style={{ color: '#fff' }}/>
                </Tooltip>
              </div>

              <div
                style={{
                  position: 'absolute',
                  top: 4,
                  right: 4,
                  cursor: 'pointer',
                  background: 'rgba(0,0,0,0.55)',
                  borderRadius: 4,
                  width: 22,
                  height: 22,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
                onClick={() => handleRemove(index)}
              >
                <Tooltip title="Xóa">
                  <DeleteOutlined style={{ color: '#ff4d4f' }}/>
                </Tooltip>
              </div>
            </div>
          )
        })}

        <div
          style={{
            width: 132,
            height: 84,
            border: '1px dashed #d9d9d9',
            borderRadius: 6,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            background: '#fafafa',
            gap: 4
          }}
          onClick={() => inputRef.current?.click()}
        >
          {uploading
            ? (
              <Spin size="small"/>
              )
            : (
              <>
                <UploadOutlined style={{ fontSize: 20, color: '#999' }}/>
                <span style={{ fontSize: 11, color: '#999' }}>Thêm VR360</span>
              </>
              )}
        </div>
      </div>

      {uploading && (
        <Progress
          percent={progress}
          size="small"
          style={{ marginTop: 12 }}
          status="active"
        />
      )}

      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED}
        multiple
        style={{ display: 'none' }}
        onChange={(e) => handleFiles(e.target.files)}
      />

      <div style={{ marginTop: 8, color: '#999', fontSize: 12 }}>
        Bấm vào ảnh để xem tham quan VR360. Hỗ trợ ảnh panorama, video, HTML, ZIP.
      </div>

      <Modal
        open={Boolean(previewUrl)}
        title={`Xem tham quan VR360 ${urls.indexOf(previewUrl || '') >= 0 ? `#${urls.indexOf(previewUrl || '') + 1}` : ''}`}
        footer={null}
        width={760}
        destroyOnHidden
        onCancel={() => setPreviewUrl(null)}
      >
        {previewUrl && <VR360Viewer url={previewUrl} height={380}/>}
      </Modal>
    </div>
  )
}

export default VR360FilesField
