import { FC } from 'react'
import { Input as InputAntd } from 'antd'
import { TextAreaProps } from 'antd/es/input'
import Style from './style.module.scss'
import clsx from 'clsx'

export interface IProps extends TextAreaProps {
  label?: string
  required?: boolean
  note?: string
  error?: string
  className?: string
  contentClassName?: string
}

export const TextArea: FC<IProps> = ({
  label,
  required,
  note,
  error,
  className,
  contentClassName,
  autoSize = { minRows: 4, maxRows: 10 },
  ...props
}) => {
  return (
    <div className={clsx(Style.container, className)}>
      {label && (
        <div className="fx fx-ai-center gap-4 subtitle-2 mb-8">
          <div className="color-text-9">{label}</div>
          {required && <div className="color-red-2">*</div>}
        </div>
      )}

      <InputAntd.TextArea
        {...props}
        autoSize={autoSize}
        status={error ? 'error' : ''}
        className={contentClassName}
      />

      {error && <div className="mt-8 body-2 color-red-2">{error}</div>}

      {note && <div className="mt-6 meta color-text-2">{note}</div>}
    </div>
  )
}
