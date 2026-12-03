import { useCallback, useEffect, useState } from 'react'
import { Button, Input, Popconfirm, Select, Space, Table, Tag, Tooltip } from 'antd'
import { DeleteOutlined, ReloadOutlined, SearchOutlined } from '@ant-design/icons'
import type { ColumnsType } from 'antd/es/table'
import { notify } from 'src/utils/notify.util'
import { ENotify } from 'src/constants/enum'
import { ActivityLogsApi } from './api/activity-logs.api'
import {
  ActivityLogResponse,
  GetActivityLogsRequest,
  PagedResult
} from './types/activity-log.types'
import {
  MODULE_LABELS,
  moduleColor,
  moduleLabel
} from '../../utils/audit-labels'
import { audit } from '../../utils/audit'

const formatDateTime = (value?: string): string => {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  })
}

const SystemLogsPage = () => {
  const [data, setData] = useState<PagedResult<ActivityLogResponse> | null>(null)
  const [loading, setLoading] = useState(false)
  const [search, setSearch] = useState('')
  const [moduleFilter, setModuleFilter] = useState('')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(20)
  const [version] = useState(0)

  const fetchData = useCallback(async () => {
    setLoading(true)
    try {
      const params: GetActivityLogsRequest = {
        pageNumber: page,
        pageSize,
        search: search.trim() || undefined,
        module: moduleFilter.trim() || undefined
      }
      const res = await ActivityLogsApi.getAll(params)
      const payload = res?.data?.data
      if (payload && typeof payload === 'object' && 'items' in payload) {
        setData(payload as unknown as PagedResult<ActivityLogResponse>)
      } else {
        setData(null)
      }
    } catch (err: any) {
      notify({
        type: ENotify.ERROR,
        message: err?.response?.data?.message || 'Không thể tải nhật ký hệ thống'
      })
    } finally {
      setLoading(false)
    }
  }, [page, pageSize, search, moduleFilter, version])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  const handleClear = async (keepFilter = false) => {
    try {
      const res = await ActivityLogsApi.clear({
        module: keepFilter ? moduleFilter.trim() || undefined : undefined
      })
      notify({
        type: ENotify.SUCCESS,
        message: `Đã xóa ${res?.data?.data ?? 0} bản ghi nhật ký`
      })
      audit(
        'Nhật ký hệ thống',
        keepFilter ? `Xóa nhật ký theo module "${moduleFilter.trim()}"` : 'Xóa toàn bộ nhật ký hệ thống'
      )
      setPage(1)
      fetchData()
    } catch (err: any) {
      notify({
        type: ENotify.ERROR,
        message: err?.response?.data?.message || 'Không thể xóa nhật ký hệ thống'
      })
    }
  }

  const columns: ColumnsType<ActivityLogResponse> = [
    {
      title: 'Thời gian',
      dataIndex: 'createdAt',
      width: 170,
      render: (value: string) => <span style={{ whiteSpace: 'nowrap' }}>{formatDateTime(value)}</span>
    },
    {
      title: 'Người dùng',
      dataIndex: 'userName',
      width: 150,
      render: (value?: string | null, row?: ActivityLogResponse) => value || (row?.userId ? `#${row.userId}` : '—')
    },
    {
      title: 'Phân mục',
      dataIndex: 'module',
      width: 180,
      render: (value?: string) => <Tag color={moduleColor(value)}>{moduleLabel(value)}</Tag>
    },
    {
      title: 'Thao tác',
      dataIndex: 'action',
      width: 200,
      ellipsis: true
    },
    {
      title: 'Chi tiết',
      dataIndex: 'detail',
      ellipsis: true,
      render: (value?: string | null) => (
        <Tooltip title={value}>
          <span>{value || '—'}</span>
        </Tooltip>
      )
    },
    {
      title: 'IP',
      dataIndex: 'ipAddress',
      width: 130,
      ellipsis: true,
      render: (value?: string | null) => value || '—'
    }
  ]

  return (
    <div className="logs-page-container">
      <div className="page-heading">
        <div>
          <h1>Nhật ký hoạt động hệ thống</h1>
          <p>Giám sát lịch sử đăng nhập, thao tác phân quyền và thay đổi dữ liệu tại Areca Resort & Spa.</p>
        </div>
        <div className="page-heading-stats">
          <span className="resort-badge-pill">
            Tổng bản ghi: <strong>{data?.totalCount ?? 0}</strong>
          </span>
        </div>
      </div>
      <Space style={{ marginBottom: 18, marginTop: 4 }} wrap>
        <Input
          allowClear
          placeholder="Tìm theo hành động, chi tiết..."
          prefix={<SearchOutlined/>}
          style={{ width: 280 }}
          value={search}
          onChange={(event) => {
            setSearch(event.target.value)
            setPage(1)
          }}
        />
        <Select
          allowClear
          placeholder="Lọc theo phân mục"
          style={{ width: 220 }}
          value={moduleFilter || undefined}
          options={Object.keys(MODULE_LABELS).map((key) => ({
            value: key,
            label: MODULE_LABELS[key]
          }))}
          onChange={(value?: string) => {
            setModuleFilter(value || '')
            setPage(1)
          }}
        />
        <Button
          icon={<ReloadOutlined/>}
          onClick={() => fetchData()}
        >
          Làm mới
        </Button>
        <Popconfirm
          title="Xóa toàn bộ nhật ký?"
          description={moduleFilter.trim() ? `Chỉ xóa nhật ký của phân mục "${moduleFilter.trim()}"?` : 'Toàn bộ lịch sử nhật ký sẽ bị xóa.'}
          okText="Xóa"
          okButtonProps={{ danger: true }}
          onConfirm={() => handleClear(Boolean(moduleFilter.trim()))}
        >
          <Button icon={<DeleteOutlined/>} danger>
            {moduleFilter.trim() ? 'Xóa theo phân mục' : 'Xóa tất cả'}
          </Button>
        </Popconfirm>
      </Space>

      <Table<ActivityLogResponse>
        loading={loading}
        columns={columns}
        dataSource={data?.items}
        rowKey="id"
        scroll={{ x: 980 }}
        pagination={{
          current: data?.pageNumber ?? page,
          pageSize: data?.pageSize ?? pageSize,
          total: data?.totalCount ?? 0,
          showSizeChanger: true,
          pageSizeOptions: [20, 50, 100],
          showTotal: (total, range) => `${range[0]}–${range[1]} / ${total} bản ghi`,
          onChange: (nextPage, nextPageSize) => {
            setPage(nextPage)
            setPageSize(nextPageSize)
          }
        }}
      />
    </div>
  )
}

export default SystemLogsPage
