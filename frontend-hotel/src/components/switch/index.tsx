import { FC } from 'react'
import { Switch as SwitchAntd, SwitchProps } from 'antd'
import { TChangeEvent } from 'src/interfaces'
import clsx from 'clsx'
import Style from './style.module.scss'

interface IProps extends Omit<SwitchProps, 'onChange'> {
  name?: string
  label?: string
  note?: string
  required?: boolean
  onChange?: (event: TChangeEvent) => void
}

export type TChangeEventSwitch = { target: { name: string; value: boolean } }

export const Switch: FC<IProps> = ({
  label,
  note,
  required,
  className,
  ...props
}) => {
  const onChange = (checked: boolean) => {
    const eventCustom: TChangeEventSwitch = {
      target: {
        name: props.name as string,
        value: checked
      }
    }

    props.onChange?.(eventCustom)
  }

  return (
    <div className={clsx(Style.container, className)}>
      {label && (
        <div className="fx fx-ai-center gap-4 subtitle-2 mb-8">
          <div className="color-text-9">{label}</div>
          {required && <div className="color-red-2">*</div>}
        </div>
      )}

      <SwitchAntd {...props} onChange={onChange}/>

      {note && <div className="meta color-text-2">{note}</div>}
    </div>
  )
}
