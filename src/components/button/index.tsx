import { CSSProperties, FC, ReactNode } from 'react'
import { Button as ButtonAntd } from 'antd'
import clsx from 'clsx'
import { BaseButtonProps } from 'antd/lib/button/button'
import Style from './style.module.scss'

interface IProps extends BaseButtonProps {
  icon?: ReactNode
  endIcon?: ReactNode
  type?: 'primary' | 'default' | 'text' | 'link'
  style?: CSSProperties
  onClick?: () => void
}

export const Button: FC<IProps> = ({
  type = 'primary',
  endIcon,
  className,
  ...props
}) => {
  return (
    <ButtonAntd
      {...props}
      type={type}
      className={clsx([
        Style.button,
        {
          [Style.buttonPrimary]: type === 'primary',
          [Style.buttonDefault]: type === 'default',
          [Style.buttonText]: type === 'text'
        },
        className
      ])}
    >
      <div className={clsx('fx fx-ai-center', !props.children && 'fx-none')}>
        {props.children}
        {endIcon && <span className="ml-8 fx">{endIcon}</span>}
      </div>
    </ButtonAntd>
  )
}
