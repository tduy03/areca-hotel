import { FC, ReactElement } from 'react'
import { Checkbox as CheckboxAntd, CheckboxProps } from 'antd'
import { CheckboxChangeEvent } from 'antd/es/checkbox'
import Style from './style.module.scss'

interface IProps extends Omit<CheckboxProps, 'onChange'> {
  required?: boolean
  name?: string
  label?: string | number | ReactElement
  checked?: boolean
  disabled?: boolean
  note?: string
  error?: string | boolean
  className?: string
  onChange?: (event: TChangeEventCheckBox) => void
}

export type TChangeEventCheckBox = CheckboxChangeEvent & {
  target: { name: string; value: boolean }
}

export const Checkbox: FC<IProps> = ({
  required,
  label,
  note,
  error,
  className,
  ...props
}) => {
  const onChange = (event: CheckboxChangeEvent) => {
    const eventCustom: TChangeEventCheckBox = {
      ...event,
      target: {
        name: event.target.name as string,
        checked: event.target.checked,
        value: event.target.checked
      }
    }

    props.onChange?.(eventCustom)
  }

  return (
    <div className={className}>
      <CheckboxAntd {...props} onChange={onChange} className={Style.container}>
        <div className="fx fx-ai-center body-2">
          {label}
          {required && <span className="ml-4 color-red-2">*</span>}
        </div>
      </CheckboxAntd>

      {note && (
        <div className="mt-6">
          <div className="meta color-text-2">{note}</div>
        </div>
      )}

      {error && <div className="mt-8 body-2 color-red-2">{error}</div>}
    </div>
  )
}
