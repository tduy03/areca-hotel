import { FC } from 'react'
import {
  Table,
  Tag,
  Button,
  Space,
  Popconfirm,
  Tooltip,
  Badge
} from 'antd'
import { EditOutlined, EyeOutlined, DeleteOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'
import type { ColumnsType } from 'antd/es/table'
import { ICustomer } from '../types/customer.types'

interface CustomerTableProps {
  items: ICustomer[]
  loading: boolean
  page?: number
  pageSize?: number
  total?: number
  onTableChange?: (pagination: any, filters: any, sorter: any) => void
  onViewDetail: (item: ICustomer) => void
  onEdit: (item: ICustomer) => void
  onDelete: (item: ICustomer) => void
  canUpdate: boolean
  canDelete: boolean
}

const formatVND = (val?: number) => {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(val || 0)
}

const genderLabel = (gender?: string | null) => {
  switch (gender) {
    case 'MALE': return <Tag color="blue">Nam</Tag>
    case 'FEMALE': return <Tag color="pink">Nữ</Tag>
    case 'OTHER': return <Tag color="cyan">Khác</Tag>
    default: return <Tag color="default">—</Tag>
  }
}

const CustomerTable: FC<CustomerTableProps> = ({
  items,
  loading,
  page = 1,
  pageSize = 10,
  total = 0,
  onTableChange,
  onViewDetail,
  onEdit,
  onDelete,
  canUpdate,
  canDelete
}: CustomerTableProps) => {
  const columns: ColumnsType<ICustomer> = [
    {
      title: 'STT',
      key: 'index',
      width: 60,
      align: 'center',
      render: (_, __, index) => (page - 1) * pageSize + index + 1
    },
    {
      title: 'Khách hàng',
      dataIndex: 'fullName',
      key: 'fullName',
      width: 200,
      sorter: true,
      render: (v, record) => (
        <div>
          <div style={{ fontWeight: 600, color: '#0f291e' }}>{v}</div>
          {record.email && <div style={{ fontSize: 12, color: '#595959' }}>{record.email}</div>}
          {record.phone && <div style={{ fontSize: 12, color: '#595959' }}>{record.phone}</div>}
        </div>
      )
    },
    {
      title: 'Giới tính',
      dataIndex: 'gender',
      key: 'gender',
      width: 90,
      align: 'center',
      render: (v) => genderLabel(v)
    },
    {
      title: 'Địa chỉ',
      dataIndex: 'address',
      key: 'address',
      ellipsis: true,
      width: 200,
      render: (v) => v || '—'
    },
    {
      title: 'CCCD/CMND',
      dataIndex: 'idCard',
      key: 'idCard',
      width: 140,
      render: (v) => v || '—'
    },
    {
      title: 'Số lần đặt',
      dataIndex: 'bookingCount',
      key: 'bookingCount',
      width: 100,
      align: 'center',
      sorter: true,
      render: (v) => (
        <Badge count={v} status={v > 0 ? 'success' : 'default'} style={{ fontSize: 14, fontWeight: 600 }}/>
      )
    },
    {
      title: 'Tổng chi tiêu',
      dataIndex: 'totalSpent',
      key: 'totalSpent',
      width: 160,
      align: 'right',
      sorter: true,
      render: (v) => <strong style={{ color: '#cf1322' }}>{formatVND(v)}</strong>
    },
    {
      title: 'Lần cuối đặt',
      dataIndex: 'lastBookingAt',
      key: 'lastBookingAt',
      width: 140,
      align: 'center',
      sorter: true,
      render: (value: string) => value ? dayjs(value).format('DD/MM/YYYY HH:mm') : '—'
    },
    {
      title: 'Ngày tạo',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 140,
      align: 'center',
      sorter: true,
      render: (value: string) => value ? dayjs(value).format('DD/MM/YYYY HH:mm') : '—'
    },
    {
      title: 'Thao tác',
      key: 'actions',
      width: 140,
      align: 'center',
      fixed: 'right' as const,
      render: (_, record) => (
        <Space size={4}>
          <Tooltip title="Xem chi tiết & Lịch sử đặt phòng">
            <Button
              type="text"
              size="small"
              icon={<EyeOutlined style={{ color: '#1890ff' }}/>}
              onClick={() => onViewDetail(record)}
            />
          </Tooltip>

          <Tooltip title="Chỉnh sửa">
            <Button
              type="text"
              size="small"
              icon={<EditOutlined style={{ color: '#fa8c16' }}/>}
              disabled={!canUpdate}
              onClick={() => onEdit(record)}
            />
          </Tooltip>

          <Tooltip title="Xóa khách hàng">
            <Popconfirm
              title={`Xóa khách hàng "${record.fullName}"?`}
              description="Hành động này không thể hoàn tác."
              okText="Xóa"
              cancelText="Hủy"
              okButtonProps={{ danger: true }}
              onConfirm={() => onDelete(record)}
            >
              <Button
                type="text"
                size="small"
                danger
                disabled={!canDelete}
                icon={<DeleteOutlined/>}
              />
            </Popconfirm>
          </Tooltip>
        </Space>
      )
    }
  ]

  return (
    <Table<ICustomer>
      rowKey="id"
      columns={columns}
      dataSource={items}
      loading={loading}
      onChange={onTableChange}
      scroll={{ x: 1100 }}
      pagination={{
        current: page,
        pageSize,
        total,
        showSizeChanger: true,
        pageSizeOptions: ['10', '20', '50', '100'],
        showTotal: (totalCount) => `Tổng cộng ${totalCount} khách hàng`
      }}
    />
  )
}

export default CustomerTable
