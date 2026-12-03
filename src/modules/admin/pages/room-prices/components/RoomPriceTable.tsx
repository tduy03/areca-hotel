import {
  DeleteOutlined,
  EditOutlined,
  EyeOutlined
} from '@ant-design/icons'
import { Button, Popconfirm, Space, Table, Tag, Tooltip } from 'antd'
import type { ColumnsType, TableProps } from 'antd/es/table'
import {
  formatPrice,
  priceStatusColor,
  priceStatusLabel,
  priceTypeColor,
  priceTypeLabel
} from '../constants/room-price.constants'
import { IRoomPrice } from '../types/room-price.types'

interface RoomPriceTableProps {
  items: IRoomPrice[]
  loading: boolean
  page?: number
  pageSize?: number
  total?: number
  onTableChange?: TableProps<IRoomPrice>['onChange']
  onViewDetail: (item: IRoomPrice) => void
  onEdit: (item: IRoomPrice) => void
  onDelete: (item: IRoomPrice) => void
  canUpdate: boolean
  canDelete: boolean
}

const RoomPriceTable = ({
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
}: RoomPriceTableProps) => {
  const columns: ColumnsType<IRoomPrice> = [
    {
      title: 'STT',
      key: 'index',
      width: 60,
      align: 'center',
      render: (_, __, index) => (page - 1) * pageSize + index + 1
    },
    {
      title: 'Tên bảng giá',
      dataIndex: 'name',
      key: 'name',
      sorter: true,
      render: (v) => <span style={{ fontWeight: 600, color: '#173D2D' }}>{v}</span>
    },
    {
      title: 'Hạng phòng',
      dataIndex: 'roomTypeName',
      key: 'roomTypeName',
      width: 160,
      render: (v) => (v ? <Tag color="geekblue">{v}</Tag> : '—')
    },
    {
      title: 'Ngày áp dụng',
      key: 'range',
      width: 200,
      render: (_, r) => (
        <span>
          {new Date(r.startDate).toLocaleDateString('vi-VN')} →{' '}
          {new Date(r.endDate).toLocaleDateString('vi-VN')}
        </span>
      )
    },
    {
      title: 'Giá',
      dataIndex: 'price',
      key: 'price',
      sorter: true,
      render: (v: number) => (
        <span style={{ fontWeight: 600, color: '#cf1322' }}>
          {formatPrice(v)}
        </span>
      )
    },
    {
      title: 'Loại giá',
      dataIndex: 'priceType',
      key: 'priceType',
      width: 130,
      render: (v: string) => (
        <Tag color={priceTypeColor(v)}>{priceTypeLabel(v)}</Tag>
      )
    },
    {
      title: 'Trạng thái',
      dataIndex: 'status',
      key: 'status',
      width: 120,
      sorter: true,
      render: (st: string) => (
        <Tag color={priceStatusColor(st)}>{priceStatusLabel(st)}</Tag>
      )
    },
    {
      title: 'Ngày tạo',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 150,
      render: (value: string) => (value ? new Date(value).toLocaleString('vi-VN') : '—')
    },
    {
      title: 'Thao tác',
      key: 'actions',
      width: 130,
      align: 'center',
      render: (_, record) => (
        <Space size={4}>
          <Tooltip title="Xem chi tiết">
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

          <Tooltip title="Xóa bảng giá">
            <Popconfirm
              title={`Bạn có chắc muốn xóa bảng giá "${record.name}"?`}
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
    <Table<IRoomPrice>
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
        showTotal: (totalCount) => `Tổng cộng ${totalCount} bảng giá`
      }}
    />
  )
}

export default RoomPriceTable
