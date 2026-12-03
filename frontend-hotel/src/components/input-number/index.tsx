import { FC, ChangeEvent } from 'react'
import { Input as InputAntd } from 'antd'
import { InputProps } from 'antd/lib/input'
import Style from './style.module.scss'
import clsx from 'clsx'
import { REGEX_IS_NUMBER } from 'src/constants/regex'

export interface IProps extends InputProps {
  label?: string
  required?: boolean
  error?: string
  regex?: RegExp
  className?: string
  contentClassName?: string
}

export const InputNumber: FC<IProps> = ({
  label,
  required,
  error,
  regex,
  className,
  contentClassName,
  ...props
}) => {
  const onChange = (event: ChangeEvent<HTMLInputElement>) => {
    const { value, name } = event.target

    if ((regex || REGEX_IS_NUMBER).test(value)) {
      if (
        value.length > 1 &&
        value.charAt(0) === '0' &&
        value.charAt(1) !== '.'
      ) {
        return props.onChange?.({
          ...event,
          target: { ...event.target, name: name, value: value.slice(1) }
        })
      }

      return props.onChange?.(event)
    }

    if (value === '') {
      return props.onChange?.({
        ...event,
        target: { ...event.target, name: name, value: '' }
      })
    }
  }

  return (
    <div className={clsx(Style.container, className)}>
      {label && (
        <div className="fx fx-ai-center gap-4 subtitle-2 mb-8">
          <div className="color-text-9">{label}</div>
          {required && <div className="color-red-2">*</div>}
        </div>
      )}

      <InputAntd
        {...props}
        onChange={onChange}
        status={error ? 'error' : ''}
        className={clsx(Style.content, contentClassName)}
      />

      {error && <div className="mt-8 body-2 color-red-2">{error}</div>}
    </div>
  )
}
