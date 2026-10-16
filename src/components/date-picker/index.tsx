import { FC, ReactElement, useMemo } from 'react'
import { DatePicker as DatePickerAntd, DatePickerProps } from 'antd'
import { InfoCircleOutlined } from '@ant-design/icons'
import type { Dayjs } from 'dayjs'
import dayjs from 'dayjs'
import { FORMAT_DATE } from 'src/constants'
import { Popover } from '../popover'
import Style from './style.module.scss'

interface ICustomProps {
  label?: string
  note?: string
  required?: boolean
  error?: string
  showTime?: boolean
  value?: string
  popoverContent?: string | ReactElement
  onChange?: (date: string) => void
}

type TProps = Omit<DatePickerProps, 'picker' | 'value' | 'onChange'> &
  ICustomProps

export const DatePicker: FC<TProps> = ({
  label,
  note,
  required,
  error,
  popoverContent,
  allowClear = true,
  format = FORMAT_DATE,
  placeholder = '',
  value,
  ...props
}) => {
  const onChange = (_: Dayjs | null, dateString: any) => {
    if (dateString) {
      const dates = (dateString as string).replaceAll('.', '-')
      return props.onChange?.(dates)
    }

    return props.onChange?.(dateString)
  }

  const dateFormatted = useMemo(() => {
    if (!value) return null
    return dayjs(value, format as string)
  }, [value, format])

  return (
    <div className={Style.container}>
      {label && (
        <div className="fx fx-ai-center gap-4 subtitle-2 mb-8">
          <div className="color-text-9">{label}</div>
          {required && <div className="color-red-2">*</div>}
          {popoverContent && (
            <Popover content={popoverContent}>
              <InfoCircleOutlined className="cursor-help color-red-2"/>
            </Popover>
          )}
        </div>
      )}

      <DatePickerAntd
        {...props}
        format={format}
        allowClear={allowClear}
        placeholder={placeholder}
        value={dateFormatted}
        onChange={onChange}
        status={error ? 'error' : ''}
        popupClassName={Style.popup}
      />

      {note && <div className="mt-8 meta color-text-2">{note}</div>}

      {error && <div className="mt-8 body-2 color-red-2">{error}</div>}
    </div>
  )
}
