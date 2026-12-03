import { ChangeEvent, FC, useRef, useState } from 'react'
import { DeleteOutlined, UploadOutlined } from '@ant-design/icons'
import { IMAGE_EXTENSIONS } from 'src/constants'
import { EShapeImage, Image } from '../image'
import Style from './style.module.scss'

interface IProps {
  size?: number
  src?: string | React.ReactElement
  shape?: EShapeImage
  note?: string
  onChange?: (event: ChangeEvent<HTMLInputElement>) => void
  onRemove?: () => void
}

export const ImageUpload: FC<IProps> = ({
  src,
  size = 100,
  shape = EShapeImage.SQUARE,
  note,
  onChange,
  onRemove,
  ...props
}) => {
  const inputRef = useRef<HTMLInputElement>(null)
  const [isOverlay, setIsOverlay] = useState(false)

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    event && onChange?.(event)
    inputRef.current?.value && (inputRef.current.value = '')
  }

  return (
    <div
      className={Style.container}
      onMouseEnter={() => setIsOverlay(true)}
      onMouseLeave={() => setIsOverlay(false)}
    >
      <Image {...props} size={size} src={src} shape={shape}/>

      {isOverlay && (
        <div
          className={Style.overlay}
          style={{
            borderRadius: shape === EShapeImage.SQUARE ? 'unset' : '50%'
          }}
        >
          {src && typeof src === 'string'
            ? (
              <div className={Style.delete} onClick={onRemove}>
                <DeleteOutlined/>
              </div>
              )
            : (
              <div onClick={() => inputRef.current?.click()}>
                <UploadOutlined/>
              </div>
              )}
        </div>
      )}

      <input
        type="file"
        ref={inputRef}
        accept={IMAGE_EXTENSIONS}
        onChange={handleChange}
        style={{ display: 'none' }}
      />

      {note && <div className="mt-6 meta color-text-2">{note}</div>}
    </div>
  )
}
