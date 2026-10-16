import { FC, useMemo } from 'react'
import { Table as TableAntd } from 'antd'
import {
  FilterValue,
  SorterResult,
  TablePaginationConfig
} from 'antd/es/table/interface'
import { ensureArray } from 'src/utils/helpers.utils'
import { IObject, IOption } from 'src/interfaces'
import { ESortType } from 'src/constants/enum'
import { ColumnType } from 'antd/es/table'
import { SORT_TYPE } from 'src/constants'
import { Pagination } from './pagination'
import Style from './style.module.scss'

interface IProps<T = Record<string, any>> {
  page?: number
  limit?: number
  total?: number
  columns: ColumnType<T>[]
  columnsTable?: IOption[]
  data: T[]
  loading?: boolean
  fixedHeader?: number
  selectedRows?: T[]
  selectedRowType?: 'checkbox' | 'radio'
  isShowPageSize?: boolean
  isItemsPerPage?: boolean
  onRow?: (record: T) => void
  onSelected?: (record: T[]) => void
  loadPage: (page: number, limit: number) => void
  rowClassName?: (record: T, index: number) => string
  onSort?: (value: { sortField?: string; sortDirection?: string }) => void
}

export const Table: FC<IProps> = ({
  data,
  loading,
  columns,
  columnsTable,
  fixedHeader,
  selectedRowType,
  selectedRows,
  onRow,
  onSort,
  onSelected,
  rowClassName,
  ...props
}) => {
  const onRowClassName = (record: Record<string, any>, index: number) => {
    if (rowClassName) {
      return rowClassName(record, index)
    }

    return index % 2 === 0 ? Style.surfaceColor : ''
  }

  const handleChange = (
    pagination: TablePaginationConfig,
    filters: Record<string, FilterValue | null>,
    sorter: SorterResult<any> | any
  ) => {
    if (!data?.length) return null

    return onSort?.({
      sortField: sorter.order ? sorter?.columnKey : undefined,
      sortDirection: SORT_TYPE[sorter.order as ESortType]
    })
  }

  const COLUMNS = useMemo(() => {
    if (columnsTable?.length) {
      const columnFiltered = columnsTable.filter(({ checked }) => checked)
      return columns.filter((item: IObject) =>
        columnFiltered.some(
          ({ value }) =>
            (value === item.key || item.key === 'action') && !item.hidden
        )
      )
    }

    return columns.filter((item: IObject) => !item.hidden)
  }, [columnsTable, columns])

  const DATA_SOURCE = useMemo(
    () => ensureArray(data)?.map((item) => ({ ...item, key: item.id })),
    [data]
  )

  return (
    <div className={Style.container}>
      <TableAntd
        columns={COLUMNS}
        dataSource={DATA_SOURCE}
        loading={loading}
        pagination={false}
        showSorterTooltip={false}
        onChange={handleChange}
        rowClassName={onRowClassName}
        onRow={(record) => ({ onClick: () => onRow?.(record) })}
        locale={{ emptyText: 'There are no records to display.' }}
        scroll={{ x: true, y: data?.length ? fixedHeader : undefined }}
        rowSelection={
          onSelected && {
            type: selectedRowType || 'checkbox',
            selectedRowKeys: ensureArray(selectedRows)?.map(({ id }) => id),
            onChange: (record, selectedRows) => onSelected?.(selectedRows)
          }
        }
      />

      <Pagination {...props} data={DATA_SOURCE}/>
    </div>
  )
}
