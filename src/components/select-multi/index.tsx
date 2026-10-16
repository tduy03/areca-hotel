import {
  Dispatch,
  FC,
  SetStateAction,
  UIEventHandler,
  useEffect,
  useMemo,
  useRef,
  useState
} from 'react'
import { Select as SelectAntd, SelectProps } from 'antd'
import { uniqBy } from 'lodash'
import { getApiErrorMessage } from 'src/utils/axios.utils'
import { IObject, IOption } from 'src/interfaces'
import { notify } from 'src/utils/notify.util'
import { ENotify } from 'src/constants/enum'
import { ensureArray } from 'src/utils/helpers.utils'
import clsx from 'clsx'
import Style from './style.module.scss'

interface ISearchOption<T = any> {
  search?: string | number
  page?: number
  isLoadMore?: boolean
  option?: T
  fnCallback?: Dispatch<SetStateAction<T>>
}

interface IProps<T = any>
  extends Omit<SelectProps, 'value' | 'onChange' | 'onSearch'> {
  label?: string
  required?: boolean
  error?: T
  note?: string
  options: IOption[]
  value: IOption[] | null
  onChange?: (option: IOption[]) => void
  onSearch?: (payload: ISearchOption) => Promise<any>
}

export const SelectMulti: FC<IProps> = ({
  label,
  required,
  error,
  note,
  className,
  options,
  ...props
}) => {
  const timeout = useRef<NodeJS.Timeout | null>(null)
  const [page, setPage] = useState<number>(1)
  const [loading, setLoading] = useState<boolean | null>(false)
  const [isLoadMore, setIsLoadMore] = useState<boolean>(true)
  const [search, setSearch] = useState<string>('')
  const [dropdownVisibleChange, setDropdownVisibleChange] =
    useState<boolean>(false)

  const onChange = (values: IOption[], option: IOption | IOption[]) => {
    if (values && props.onChange) {
      const options: IOption[] = option.map((item: IObject) => ({
        label: item.label,
        value: item.value
      }))

      return props.onChange(options)
    }
  }

  const filterOption = (input: string, option?: IOption): boolean => {
    if (props.onSearch) {
      return true
    }

    return !!option?.label
      ?.toString()
      .toLowerCase()
      .includes(input.toLowerCase())
  }

  const handleSearch = (search: string) => {
    if (timeout.current) {
      clearTimeout(timeout.current)
    }

    timeout.current = setTimeout(() => {
      setSearch(search)
      loadSearch(search, 1)
      setPage(1)
    }, 400)
  }

  const onPopupScroll: UIEventHandler<HTMLDivElement> = (event) => {
    const scrollTop = (event.target as HTMLDivElement).scrollTop
    const clientHeight = (event.target as HTMLDivElement).clientHeight
    const scrollHeight = (event.target as HTMLDivElement).scrollHeight

    if (
      Math.ceil(scrollTop) + clientHeight === scrollHeight &&
      isLoadMore &&
      !loading
    ) {
      loadSearch(search, page + 1, true)
      setPage((page) => page + 1)
    }
  }

  const loadSearch = async (
    search?: string | number,
    page = 1,
    isLoadMore?: boolean
  ) => {
    try {
      if (!props.onSearch) return
      setLoading(true)

      const payload = {
        search,
        page,
        isLoadMore
      }

      const data = await props.onSearch(payload)
      setIsLoadMore(data?.isLoadMore)
    } catch (error) {
      notify({
        type: ENotify.ERROR,
        message: getApiErrorMessage(error)
      })
    } finally {
      setLoading(null)
    }
  }

  useEffect(() => {
    if (dropdownVisibleChange && props.onSearch) {
      loadSearch('', 1)
      setSearch('')
      setPage(1)
    }
  }, [dropdownVisibleChange])

  const optionsFiltered = useMemo(
    () => uniqBy([...options, ...ensureArray(props.value)], 'value'),
    [props.value, options]
  )

  return (
    <div className={clsx(Style.container, className)}>
      {label && (
        <div className="fx fx-ai-center gap-4 subtitle-2 f-medium mb-8">
          <div className="color-text-9">{label}</div>
          {required && <div className="color-red-2">*</div>}
        </div>
      )}

      <SelectAntd
        {...props}
        mode="multiple"
        loading={!!loading}
        onChange={onChange}
        onSearch={handleSearch}
        filterOption={filterOption}
        onPopupScroll={onPopupScroll}
        onDropdownVisibleChange={setDropdownVisibleChange}
        status={error ? 'error' : ''}
      >
        {optionsFiltered?.map((item) => (
          <SelectAntd.Option
            className={Style.option}
            key={item.value}
            label={item.label}
            value={item.value}
          >
            {item.imageUrl && (
              <img
                src={item.imageUrl}
                alt={item.label as string}
                width={16}
                height={16}
              />
            )}
            <div className="body-2">{item.label}</div>
          </SelectAntd.Option>
        ))}
      </SelectAntd>

      {note && <div className="mt-6 meta color-gray-6">{note}</div>}

      {error && <div className="mt-8 body-2 color-red-2">{error}</div>}
    </div>
  )
}
