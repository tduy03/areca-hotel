import {
  ChangeEvent,
  FC,
  KeyboardEvent,
  useEffect,
  useRef,
  useState
} from 'react'
import { Input as InputAntd } from 'antd'
import { InputProps } from 'antd/lib/input'
import clsx from 'clsx'
import { IconInputSearch } from 'src/assets/icons'
import Style from './style.module.scss'

export interface IProps extends Omit<InputProps, 'onChange' | 'onKeyDown'> {
  width?: number
  label?: string
  required?: boolean
  isApplyChange?: boolean
  className?: string
  contentClassName?: string
  onChange?: (value: string) => void
  onKeyDown?: (value: string) => void
}

export const InputSearch: FC<IProps> = ({
  placeholder = '',
  isApplyChange,
  className,
  contentClassName,
  suffix = <IconInputSearch/>,
  width,
  label,
  required,
  ...props
}) => {
  const inputRef = useRef<NodeJS.Timeout | null>(null)
  const [value, setValue] = useState<string>('')

  const onChange = (event: ChangeEvent<HTMLInputElement>) => {
    const { value } = event.target
    setValue(value)

    if (isApplyChange) {
      return props.onChange?.(value)
    }

    if (inputRef.current) {
      clearTimeout(inputRef.current)
    }

    inputRef.current = setTimeout(() => {
      props.onChange?.(value)
    }, 400)
  }

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== 'Enter') return

    setTimeout(() => {
      props.onKeyDown?.(value)
    }, 500)
  }

  useEffect(() => {
    setValue(props.value as string)
  }, [props.value])

  return (
    <div className={className}>
      {label && (
        <div className="fx fx-ai-center gap-4 subtitle-2 mb-8">
          <div className="color-text-9">{label}</div>
          {required && <div className="color-red-2">*</div>}
        </div>
      )}

      <InputAntd
        {...props}
        value={value}
        onChange={onChange}
        onKeyDown={onKeyDown}
        suffix={suffix}
        placeholder={placeholder}
        className={clsx(Style.content, contentClassName)}
        style={{ width, minWidth: width }}
      />
    </div>
  )
}
