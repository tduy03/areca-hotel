import { FC, ReactElement } from 'react'
import { Avatar, AvatarProps } from 'antd'
import { upperCase } from 'src/utils/helpers.utils'

export enum EShapeImage {
  SQUARE = 'square',
  CIRCLE = 'circle'
}

interface IProps {
  src?: string | null | ReactElement
  size?: number
  shape?: 'square' | 'circle'
}

export const Image: FC<AvatarProps & IProps> = ({
  src,
  size = 64,
  shape = 'square',
  ...props
}) => {
  if (src) {
    return (
      <Avatar
        {...props}
        shape={shape}
        size={size}
        src={src}
        style={{ minWidth: size }}
      />
    )
  }

  return (
    <Avatar {...props} shape={shape} size={size} style={{ minWidth: size }}>
      {upperCase(props.children)}
    </Avatar>
  )
}
