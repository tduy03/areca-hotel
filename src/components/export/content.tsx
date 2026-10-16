import { ComponentProps, FC, useEffect, useState } from 'react'
import { Button } from '../button'
import { useDispatch } from 'react-redux'
import { resetModal } from 'src/store/actions'
import { RadioGroup } from '../radio-group'
import { RadioChangeEvent } from 'antd'
import { Export } from '.'
import Style from './style.module.scss'

export enum ETypeExport {
  XLS = 'xls',
  CSV = 'csv'
}

export const ExportContent: FC<ComponentProps<typeof Export>> = ({
  options,
  onExport
}) => {
  const dispatch = useDispatch()
  const [value, setValue] = useState<ETypeExport>(ETypeExport.XLS)

  const onClose = () => dispatch(resetModal())

  const onChange = (event: RadioChangeEvent) => {
    const { value } = event.target
    setValue(value)
  }

  useEffect(() => {
    if (options.length) {
      const value: ETypeExport = options.find(({ checked }) => checked)
        ?.value as ETypeExport
      setValue(value)
    }
  }, [options])

  return (
    <div>
      <div className={Style.body}>
        <div>File Format</div>
        <div>
          <RadioGroup value={value} options={options} onChange={onChange}/>
        </div>
      </div>
      <div className={Style.action}>
        <Button type="text" onClick={onClose}>
          Close
        </Button>
        <Button onClick={() => onExport?.(value)}>Export</Button>
      </div>
    </div>
  )
}
