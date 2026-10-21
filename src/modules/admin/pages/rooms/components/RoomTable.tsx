import {
  DeleteOutlined,
  EditOutlined,
  EyeOutlined
} from '@ant-design/icons'
import { Button, Popconfirm, Space, Table, Tag, Tooltip } from 'antd'
import type { ColumnsType, TableProps } from 'antd/es/table'
import { roomStatusColor, roomStatusLabel } from '../constants/room.constants'
import { IRoom } from '../types/room.types'

interface RoomTableProps {
  items: IRoom[]
  loading: boolean
  page?: number
  pageSize?: number
  total?: number
  onTableChange?: TableProps<IRoom>['onChange']
  onViewDetail: (item: IRoom) => void
  onEdit: (item: IRoom) => void
  onDelete: (item: IRoom) => void
  canUpdate: boolean
  canDelete: boolean
}

const RoomTable = ({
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
}: RoomTableProps) => {
  const columns: ColumnsType<IRoom> = [
    {
      title: 'STT',
      key: 'index',
      width: 60,
      align: 'center',
      render: (_, __, index) => (page - 1) * pageSize + index + 1
    },
    {
      title: 'Số phòng',
      dataIndex: 'roomNumber',
      key: 'roomNumber',
      sorter: true,
      render: (v) => (
        <Tag color="cyan" style={{ fontWeight: 600 }}>{v}</Tag>
      )
    },
    {
      title: 'Tên phòng',
      dataIndex: 'roomName',
      key: 'roomName',
      sorter: true,
      render: (v) => v || '—'
    },
    {
      title: 'Tầng',
      dataIndex: 'floor',
      key: 'floor',
      width: 80,
      render: (v) => v || '—'
    },
    {
      title: 'Hạng phòng',
      dataIndex: 'roomType',
      key: 'roomType',
      width: 220,
      ellipsis: true,
      render: (_, r) => {
        if (!r.roomType) return '—'

        const label = `${r.roomType.name} (${r.roomType.code})`

        return (
          <Tooltip title={label}>
            <Tag
              color="geekblue"
              style={{
                maxWidth: '100%',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
                verticalAlign: 'middle'
              }}
            >
              {label}
            </Tag>
          </Tooltip>
        )
      }
    },
    {
      title: 'Trạng thái',
      dataIndex: 'status',
      key: 'status',
      width: 130,
      sorter: true,
      render: (st: string) => (
        <Tag color={roomStatusColor(st)}>{roomStatusLabel(st)}</Tag>
      )
    },
    {
      title: 'Ghi chú',
      dataIndex: 'note',
      key: 'note',
      ellipsis: true,
      render: (v) => v || '—'
    },
    {
      title: 'Ngày tạo',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 150,
      sorter: true,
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

          <Tooltip title="Xóa phòng">
            <Popconfirm
              title={`Bạn có chắc muốn xóa phòng "${record.roomNumber}"?`}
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
    <Table<IRoom>
      rowKey="id"
      columns={columns}
      dataSource={items}
      loading={loading}
      onChange={onTableChange}
      scroll={{ x: 1000 }}
      pagination={{
        current: page,
        pageSize,
        total,
        showSizeChanger: true,
        pageSizeOptions: ['10', '20', '50', '100'],
        showTotal: (totalCount) => `Tổng cộng ${totalCount} phòng`
      }}
    />
  )
}

export default RoomTable
