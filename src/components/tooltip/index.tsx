import { FC } from 'react'
import { Tooltip as TooltipBasic } from 'antd'
import { TooltipProps as TooltipBasicProps } from 'antd/lib/tooltip'
import Style from './style.module.scss'
import clsx from 'clsx'

interface IProps {
  fontSize?: number
}

export const Tooltip: FC<IProps & TooltipBasicProps> = ({
  fontSize = 12,
  className,
  ...props
}) => {
  return (
    <TooltipBasic
      {...props}
      overlayInnerStyle={{ fontSize }}
      className={clsx(Style.container, className)}
    >
      <div className="fx fx-ai-center">{props.children}</div>
    </TooltipBasic>
  )
}
