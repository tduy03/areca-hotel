import { FC, ReactElement } from 'react'
import { Tag as TagAntd, TagProps } from 'antd'
import Style from './style.module.scss'
import clsx from 'clsx'

interface IProps extends TagProps {
  label: string | number | null | ReactElement
  textColor?: string
}

export const Tag: FC<IProps> = ({
  label,
  color,
  textColor,
  bordered = false,
  ...props
}) => {
  return (
    <TagAntd
      {...props}
      color={color}
      bordered={bordered}
      className={clsx(Style.container, { [Style.overrideColor]: !color })}
      style={{ color: textColor, fontSize: '14px', ...props.style }}
    >
      {label}
    </TagAntd>
  )
}
