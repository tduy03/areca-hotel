import { CSSProperties, FC } from 'react'
import { Divider as DividerAntd } from 'antd'
import { Colors } from 'src/constants/theme'
import clsx from 'clsx'
import Style from './style.module.scss'

interface IProps {
  color?: string
  className?: string
  style?: CSSProperties
}

export const Divider: FC<IProps> = ({
  color = Colors.primary,
  className,
  ...props
}) => {
  return (
    <DividerAntd
      {...props}
      style={{
        border: `1px solid ${color}`,
        borderBottom: 'unset',
        ...props.style
      }}
      className={clsx(Style.containers, className)}
    />
  )
}
