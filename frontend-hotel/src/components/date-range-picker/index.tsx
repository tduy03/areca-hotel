import { FC, useEffect, useMemo, useState } from 'react'
import dayjs, { Dayjs } from 'dayjs'
import { DatePicker } from 'antd'
import { CalendarOutlined } from '@ant-design/icons'
import { RangePickerProps } from 'antd/es/date-picker'
import { FORMAT_DATE } from 'src/constants'
import { PRESETS } from './constants'
import { Button } from '../button'
import Style from './style.module.scss'
import clsx from 'clsx'

interface ICustomProps {
  label?: string
  note?: string
  required?: boolean
  error?: string
  showTime?: boolean
  disabled?: boolean
  values?: (string | null)[]
  onChange?: (date: (string | null)[]) => void
}

type IDateRangePickerProps = Omit<
  RangePickerProps,
  'rangePicker' | 'picker' | 'value' | 'onChange'
> &
  ICustomProps

type RangeValue = [Dayjs | null, Dayjs | null] | null

export const DateRangePicker: FC<IDateRangePickerProps> = ({
  label,
  note,
  required,
  error,
  format = FORMAT_DATE,
  ...props
}) => {
  const [open, setOpen] = useState<boolean>(false)
  const [presets] = useState(PRESETS)
  const [values, setValues] = useState<(string | null)[]>([null, null])
  const [valuesLocal, setValuesLocal] = useState<(string | null)[]>([
    null,
    null
  ])

  const formatDateToDash = (date: string) => {
    const dates = date?.split('.')

    if (dates?.length === 3) {
      return dates.join('-')
    }

    return null
  }

  const handleChange = (_: RangeValue, dateString: string[]) => {
    if (dateString) {
      const data = dateString.map((date) => formatDateToDash(date))
      return setValuesLocal(data)
    }

    return setValuesLocal(dateString)
  }

  const handleApply = () => {
    setOpen(false)
    props.onChange?.(valuesLocal)
  }

  const handlePreset = (dates: (string | null)[]) => {
    setValues(dates)
    setOpen(false)
    props.onChange?.(dates)
  }

  useEffect(() => {
    if (props.values) {
      setValues(props.values || [null, null])
      setValuesLocal(props.values || [null, null])
    }
  }, [props.values])

  const valueFormatted = useMemo(
    () =>
      values.map((value) =>
        value ? dayjs(value, format as string) : null
      ) as RangeValue,
    [values]
  )

  const presetFormatted = useMemo(() => {
    const preset = presets.find(
      ({ value }) => JSON.stringify(value) === JSON.stringify(values)
    )

    return preset
  }, [presets, values])

  return (
    <div className={Style.container}>
      {label && (
        <div className="fx fx-ai-center gap-4 subtitle-2 mb-8">
          <div className="color-text-9">{label}</div>
          {required && <div className="color-red-2">*</div>}
        </div>
      )}

      <div className="position-relative">
        {!open &&
          (presetFormatted
            ? (
              <Button
                type="default"
                disabled={props.disabled}
                endIcon={<CalendarOutlined/>}
                onClick={() => setOpen(true)}
              >
                {presetFormatted.label}
              </Button>
              )
            : (
              <DatePicker.RangePicker
                {...props}
                open={open}
                format={format}
                value={valueFormatted}
                popupClassName={Style.popup}
                superPrevIcon={null}
                superNextIcon={null}
                onChange={handleChange}
                status={error ? 'error' : ''}
                onOpenChange={() => setOpen(true)}
                renderExtraFooter={() => (
                  <div className="fx fx-ai-center gap-16">
                    <Button type="text" onClick={() => setOpen(false)}>
                      Cancel
                    </Button>
                    <Button onClick={handleApply}>Apply</Button>
                  </div>
                )}
                panelRender={(panelNode) => (
                  <div className="fx">
                    <div className={Style.panel}>
                      {presets.map((item, index) => {
                        const isActive =
                        JSON.stringify(item.value) === JSON.stringify(values)

                        return (
                          <div
                            className={clsx({
                              [Style.panelActive]: isActive
                            })}
                            key={index}
                            onClick={() => handlePreset(item.value)}
                          >
                            {item.label}
                          </div>
                        )
                      })}
                    </div>
                    {panelNode}
                  </div>
                )}
              />
              ))}

        {open && (
          <DatePicker.RangePicker
            {...props}
            className={clsx(!open && Style.preset)}
            popupClassName={Style.popup}
            open={open}
            format={format}
            value={valueFormatted}
            superPrevIcon={null}
            superNextIcon={null}
            onChange={handleChange}
            status={error ? 'error' : ''}
            onOpenChange={() => setOpen(true)}
            renderExtraFooter={() => (
              <div className="fx fx-ai-center gap-16">
                <Button type="text" onClick={() => setOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleApply}>Apply</Button>
              </div>
            )}
            panelRender={(panelNode) => (
              <div className="fx">
                <div className={Style.panel}>
                  {presets.map((item, index) => {
                    const isActive =
                      JSON.stringify(item.value) === JSON.stringify(values)

                    return (
                      <div
                        className={clsx({
                          [Style.panelActive]: isActive
                        })}
                        key={index}
                        onClick={() => handlePreset(item.value)}
                      >
                        {item.label}
                      </div>
                    )
                  })}
                </div>
                {panelNode}
              </div>
            )}
          />
        )}
      </div>

      {note && <div className="mt-8 meta color-text-2">{note}</div>}

      {error && <div className="mt-8 body-2 color-red-2">{error}</div>}
    </div>
  )
}
