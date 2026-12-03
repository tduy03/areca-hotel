import { FC, useEffect, useState } from 'react'
import { Pagination as PaginationAntd } from 'antd'
import { IOption, TChangeEventSelect } from 'src/interfaces'
import { formatCountDisplay } from 'src/utils/helpers.utils'
import { LIMIT_DEFAULT } from 'src/constants'
import Style from './style.module.scss'
import { Select } from '../select'
import clsx from 'clsx'

interface IProps<T = Record<string, any>> {
  page?: number
  limit?: number
  total?: number
  data?: T[]
  isItemsPerPage?: boolean
  isShowPageSize?: boolean
  loadPage?: (page: number, limit: number) => void
}

export const Pagination: FC<IProps> = ({
  isItemsPerPage = true,
  isShowPageSize = true,
  page = 1,
  limit = LIMIT_DEFAULT,
  total = 0,
  data = [],
  loadPage
}) => {
  const [pageSize, setPageSize] = useState<number>(limit)

  const options: IOption[] = [
    { label: 10, value: 10 },
    { label: 25, value: 25 },
    { label: 50, value: 50 },
    { label: 100, value: 100 }
  ]

  const onChangePageSize = (value: TChangeEventSelect) => {
    const pageSize = Number((value as IOption)?.value)

    if (pageSize) {
      setPageSize(pageSize)
      loadPage?.(1, pageSize)
    }
  }

  useEffect(() => {
    setPageSize(limit)
  }, [limit])

  if (!data?.length || !isShowPageSize) {
    return null
  }

  return (
    <div className={Style.pagination}>
      {isItemsPerPage && (
        <>
          <div className={Style.paginationShow}>
            <span>Items per page:</span>
            <Select
              value={{ label: pageSize, value: pageSize }}
              options={options}
              onChange={onChangePageSize}
              style={{ width: 80 }}
            />
          </div>

          <div className={clsx(Style.paginationShow, 'ml-20 mr-12')}>
            <span>
              {page === 1 ? 1 : pageSize * page - pageSize + 1} -{' '}
              {data.length < pageSize
                ? pageSize * page - pageSize + data.length
                : pageSize * page || 0}{' '}
              of {formatCountDisplay(total)}
            </span>
          </div>
        </>
      )}

      <PaginationAntd
        showLessItems
        current={page}
        pageSize={limit}
        total={total}
        onChange={loadPage}
      />
    </div>
  )
}
