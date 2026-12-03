import { FC, ReactElement, useMemo } from 'react'
import { Select as SelectAntd, SelectProps } from 'antd'
import { InfoCircleOutlined } from '@ant-design/icons'
import { EStatus } from 'src/constants/enum'
import { IOption } from 'src/interfaces'
import { Popover } from '../popover'
import Style from './style.module.scss'
import clsx from 'clsx'

interface IProps extends Omit<SelectProps, 'value' | 'onChange' | 'options'> {
  label?: string
  required?: boolean
  error?: string | null
  note?: string
  value: EStatus | string | null
  options?: EStatus[]
  popoverContent?: string | ReactElement
  onChange?: (value: EStatus | string) => void
}

export const SelectStatus: FC<IProps> = ({
  label,
  required,
  error,
  note,
  popoverContent,
  ...props
}) => {
  const options: IOption[] = useMemo(
    () => [
      {
        label: (
          <div className="fx fx-ai-center gap-8">
            <div className={clsx(Style.circle, 'bg-black-5')}/>
            <div>All</div>
          </div>
        ),
        value: EStatus.ALL
      },
      {
        label: (
          <div className="fx fx-ai-center gap-8">
            <div className={clsx(Style.circle, 'bg-black-5')}/>
            <div>Status</div>
          </div>
        ),
        value: EStatus.STATUS
      },
      {
        label: (
          <div className="fx fx-ai-center gap-8">
            <div className={clsx(Style.circle, 'bg-green-2')}/>
            <div>Active</div>
          </div>
        ),
        value: EStatus.ACTIVE
      },
      {
        label: (
          <div className="fx fx-ai-center gap-8">
            <div className={clsx(Style.circle, 'bg-orange-2')}/>
            <div>Pending</div>
          </div>
        ),
        value: EStatus.PENDING
      },
      {
        label: (
          <div className="fx fx-ai-center gap-8">
            <div className={clsx(Style.circle, 'bg-red-2')}/>
            <div>Inactive</div>
          </div>
        ),
        value: EStatus.INACTIVE
      },
      {
        label: (
          <div className="fx fx-ai-center gap-8">
            <div className={clsx(Style.circle, 'bg-orange-2')}/>
            <div>Processing</div>
          </div>
        ),
        value: EStatus.PROCESSING
      }
    ],
    []
  )

  const optionsFiltered = useMemo(
    () =>
      options.filter((item: IOption) =>
        props.options?.includes(item.value as EStatus)
      ),
    [props.options]
  )

  return (
    <div className={Style.container}>
      {label && (
        <div className="fx fx-ai-center gap-4 subtitle-2 f-medium mb-8">
          <div className="color-text-9">{label}</div>
          {required && <div className="color-red-2">*</div>}
          {popoverContent && (
            <Popover content={popoverContent}>
              <InfoCircleOutlined className="cursor-help color-gray-55"/>
            </Popover>
          )}
        </div>
      )}

      <SelectAntd
        {...props}
        options={optionsFiltered}
        status={error ? 'error' : ''}
      />

      {note && <div className="mt-6 meta color-gray-6">{note}</div>}

      {error && <div className="mt-8 body-2 color-red">{error}</div>}
    </div>
  )
}
