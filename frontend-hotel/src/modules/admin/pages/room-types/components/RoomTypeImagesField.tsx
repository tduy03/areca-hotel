import { useRef, useState } from 'react'
import { DeleteOutlined, StarFilled, StarOutlined, UploadOutlined } from '@ant-design/icons'
import { Image, Spin, Tooltip, message } from 'antd'
import { formatImage } from 'src/utils/helpers.utils'
import { UploadApi } from '../api/room-type.api'
import { IRoomTypeImageRequest } from '../types/room-type.types'

interface RoomTypeImagesFieldProps {
  value?: IRoomTypeImageRequest[]
  onChange?: (value: IRoomTypeImageRequest[]) => void
}

const RoomTypeImagesField = ({ value = [], onChange }: RoomTypeImagesFieldProps) => {
  const inputRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)

  const sync = (next: IRoomTypeImageRequest[]) => {
    onChange?.(next)
  }

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files ? Array.from(event.target.files) : []
    event.target.value = ''

    if (files.length === 0) return

    try {
      setUploading(true)
      const responses = await Promise.all(files.map((file) => UploadApi.uploadImage(file)))
      const newImages: IRoomTypeImageRequest[] = responses
        .map((response, idx): IRoomTypeImageRequest | null => {
          if (response.data && (response.data.status === 200 || response.data.status === 201)) {
            const url = response.data.data as string
            return {
              imageUrl: url,
              thumbnailUrl: url,
              isPrimary: value.length === 0 && idx === 0,
              sortOrder: value.length + idx
            }
          }
          return null
        })
        .filter((image): image is IRoomTypeImageRequest => image !== null)

      if (newImages.length > 0) {
        sync([...value, ...newImages])
      }
      if (newImages.length !== files.length) {
        message.error('Một số ảnh upload không thành công')
      }
    } catch (error: any) {
      message.error(error?.response?.data?.message || 'Upload ảnh thất bại')
    } finally {
      setUploading(false)
    }
  }

  const setPrimary = (index: number) => {
    sync(
      value.map((img, i) => ({
        ...img,
        isPrimary: i === index
      }))
    )
  }

  const removeImage = (index: number) => {
    const next = value.filter((_, i) => i !== index)
    if (next.length > 0 && !next.some((img) => img.isPrimary)) {
      next[0] = { ...next[0], isPrimary: true }
    }
    sync(next.map((img, i) => ({ ...img, sortOrder: i })))
  }

  return (
    <div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
        {value.map((img, index) => (
          <div key={index} style={{ position: 'relative', width: 96, height: 72 }}>
            <Image
              src={formatImage(img.imageUrl)}
              width={96}
              height={72}
              style={{ objectFit: 'cover', borderRadius: 6 }}
            />
            <div
              style={{
                position: 'absolute',
                top: 4,
                left: 4,
                cursor: 'pointer',
                background: 'rgba(0,0,0,0.45)',
                borderRadius: 4,
                width: 22,
                height: 22,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
              onClick={() => setPrimary(index)}
            >
              <Tooltip title={img.isPrimary ? 'Ảnh chính' : 'Đặt làm ảnh chính'}>
                {img.isPrimary
                  ? <StarFilled style={{ color: '#faad14' }}/>
                  : <StarOutlined style={{ color: '#fff' }}/>}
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
              onClick={() => removeImage(index)}
            >
              <DeleteOutlined style={{ color: '#ff4d4f' }}/>
            </div>
          </div>
        ))}

        <div
          style={{
            width: 96,
            height: 72,
            border: '1px dashed #d9d9d9',
            borderRadius: 6,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            background: '#fafafa'
          }}
          onClick={() => inputRef.current?.click()}
        >
          {uploading ? <Spin/> : <UploadOutlined style={{ fontSize: 20, color: '#999' }}/>}
        </div>
      </div>

      <input
        type="file"
        ref={inputRef}
        multiple
        accept="image/png,image/jpeg,image/gif,image/webp"
        onChange={handleFileChange}
        style={{ display: 'none' }}
      />

      <div style={{ marginTop: 8, color: '#999', fontSize: 12 }}>
        Có thể chọn nhiều ảnh cùng lúc. Bấm sao để chọn ảnh chính (hiển thị trong danh sách phòng). Hỗ trợ PNG, JPG, GIF, WEBP.
      </div>
    </div>
  )
}

export default RoomTypeImagesField
