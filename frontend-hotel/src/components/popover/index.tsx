import { FC, ReactElement } from 'react'
import { Popover as PopoverAntd, PopoverProps } from 'antd'
import Style from './style.module.scss'
import clsx from 'clsx'

interface IProps extends PopoverProps {
  className?: string
  overlayClassName?: string
  content: string | ReactElement
}

export const Popover: FC<IProps> = ({
  placement = 'bottom',
  className,
  overlayClassName,
  ...props
}) => {
  return (
    <PopoverAntd
      {...props}
      placement={placement}
      className={clsx(Style.container, className)}
      overlayClassName={clsx(Style.overlay, overlayClassName)}
      content={props.content}
    >
      {props.children}
    </PopoverAntd>
  )
}
