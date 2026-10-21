import {
  DeleteOutlined,
  EditOutlined
} from '@ant-design/icons'
import { Button, Popconfirm, Space, Table, Tag, Tooltip } from 'antd'
import type { ColumnsType, TableProps } from 'antd/es/table'
import { amenityStatusColor } from '../constants/room-type.constants'
import { IAmenity } from '../types/room-type.types'

interface AmenityTableProps {
  items: IAmenity[]
  loading: boolean
  page?: number
  pageSize?: number
  total?: number
  onTableChange?: TableProps<IAmenity>['onChange']
  onEdit: (item: IAmenity) => void
  onDelete: (item: IAmenity) => void
  canUpdate: boolean
  canDelete: boolean
}

const AmenityTable = ({
  items,
  loading,
  page = 1,
  pageSize = 10,
  total = 0,
  onTableChange,
  onEdit,
  onDelete,
  canUpdate,
  canDelete
}: AmenityTableProps) => {
  const columns: ColumnsType<IAmenity> = [
    {
      title: 'STT',
      key: 'index',
      width: 60,
      align: 'center',
      render: (_, __, index) => (page - 1) * pageSize + index + 1
    },
    {
      title: 'Mã',
      dataIndex: 'code',
      key: 'code',
      sorter: true,
      render: (v) => (
        <Tag color="geekblue" style={{ fontWeight: 600 }}>{v}</Tag>
      )
    },
    {
      title: 'Tên tiện nghi',
      dataIndex: 'name',
      key: 'name',
      sorter: true,
      render: (v) => <span style={{ fontWeight: 600, color: '#1e4752' }}>{v}</span>
    },
    {
      title: 'Mô tả',
      dataIndex: 'description',
      key: 'description',
      ellipsis: true,
      render: (v) => v || '—'
    },
    {
      title: 'Thứ tự',
      dataIndex: 'sortOrder',
      key: 'sortOrder',
      width: 90,
      align: 'center',
      sorter: true
    },
    {
      title: 'Trạng thái',
      dataIndex: 'status',
      key: 'status',
      width: 130,
      sorter: true,
      render: (st: string) => (
        <Tag color={amenityStatusColor(st)}>
          {st === 'ACTIVE' ? 'Hoạt động' : 'Không hoạt động'}
        </Tag>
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
      width: 110,
      align: 'center',
      render: (_, record) => (
        <Space size={4}>
          <Tooltip title="Chỉnh sửa">
            <Button
              type="text"
              size="small"
              icon={<EditOutlined style={{ color: '#fa8c16' }}/>}
              disabled={!canUpdate}
              onClick={() => onEdit(record)}
            />
          </Tooltip>

          <Tooltip title="Xóa tiện nghi">
            <Popconfirm
              title={`Bạn có chắc muốn xóa tiện nghi "${record.name}"?`}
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
    <Table<IAmenity>
      rowKey="id"
      columns={columns}
      dataSource={items}
      loading={loading}
      onChange={onTableChange}
      pagination={{
        current: page,
        pageSize,
        total,
        showSizeChanger: true,
        pageSizeOptions: ['10', '20', '50', '100'],
        showTotal: (totalCount) => `Tổng cộng ${totalCount} tiện nghi`
      }}
    />
  )
}

export default AmenityTable
