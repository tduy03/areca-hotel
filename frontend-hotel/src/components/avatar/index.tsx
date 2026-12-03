import { Avatar as AvatarAntd } from 'antd'
import { FC } from 'react'

interface IProps<T = any> {
  size?: number
  icon?: T
  style?: T
}

export const Avatar: FC<IProps> = ({ style, ...props }) => {
  if (!props.children) {
    return (
      <AvatarAntd {...props} onError={() => false}>
        {props.children}
      </AvatarAntd>
    )
  }

  return (
    <AvatarAntd size={props.size} style={style}>
      {props.children}
    </AvatarAntd>
  )
}
