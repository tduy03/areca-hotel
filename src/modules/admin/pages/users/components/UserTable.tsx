import {
  DeleteOutlined,
  EditOutlined
} from '@ant-design/icons'
import { Avatar, Button, Popconfirm, Space, Table, Tag, Tooltip } from 'antd'
import type { ColumnsType, TableProps } from 'antd/es/table'

import { IUser } from '../types/user.types'

interface UserTableProps {
  users: IUser[]
  loading: boolean
  page?: number
  pageSize?: number
  total?: number
  onTableChange?: TableProps<IUser>['onChange']
  onViewDetail: (user: IUser) => void
  onEdit: (user: IUser) => void
  onDelete: (user: IUser) => void
  canUpdate: boolean
  canDelete: boolean
}

// Avatar màu ổn định theo tên (backend chưa lưu ảnh đại diện)
const avatarColor = (user: IUser) => {
  if (user.status !== 1) {
    return '#bfbfbf'
  }
  const palette = ['#173D2D', '#123e6b', '#7a4d0f', '#5b2c6f', '#0f5e68']
  const key = (user.fullName || user.userName || 'U').charCodeAt(0)
  return palette[key % palette.length]
}

const UserTable = ({
  users,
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
}: UserTableProps) => {
  const columns: ColumnsType<IUser> = [
    {
      title: 'STT',
      key: 'index',
      width: 48,
      align: 'center',
      render: (_, __, index) => (
        <span style={{ fontSize: 12, color: '#8c8c8c' }}>
          {(page - 1) * pageSize + index + 1}
        </span>
      )
    },
    {
      title: 'Họ tên',
      dataIndex: 'fullName',
      key: 'fullName',
      sorter: true,
      render: (_, record) => {
        const roleNames = record.roles?.map((role) => role.name || role.code).filter(Boolean) || []

        return (
          <div
            style={{ display: 'flex', alignItems: 'center', gap: 12, cursor: 'pointer' }}
            title="Click để xem chi tiết"
            onClick={() => onViewDetail(record)}
          >
            <Avatar
              size={40}
              style={{ backgroundColor: avatarColor(record), fontWeight: 600, flexShrink: 0 }}
            >
              {(record.fullName || record.userName || 'U').charAt(0).toUpperCase()}
            </Avatar>
            <div style={{ lineHeight: 1.45, minWidth: 0 }}>
              <div style={{ fontWeight: 600, color: '#173D2D' }}>
                {record.fullName || record.userName}
              </div>
              {roleNames.length > 0 && (
                <div style={{ color: '#8c8c8c', fontWeight: 500, fontSize: 12 }}>
                  {roleNames.join(', ')}
                </div>
              )}
            </div>
          </div>
        )
      }
    },
    {
      title: 'Email',
      dataIndex: 'email',
      key: 'email',
      render: (v: string | null) => v || <span style={{ color: '#bfbfbf' }}>—</span>
    },
    {
      title: 'Số điện thoại',
      dataIndex: 'phone',
      key: 'phone',
      width: 140,
      render: (v: string | null) => v || <span style={{ color: '#bfbfbf' }}>—</span>
    },
    {
      title: 'Phòng ban',
      dataIndex: 'departmentName',
      key: 'department',
      filters: [],
      render: (v: string | null, record) => {
        if (!record.departmentName) {
          return <span style={{ color: '#bfbfbf' }}>Chưa phân ban</span>
        }
        return <Tag color="geekblue">{record.departmentName}</Tag>
      }
    },
    {
      title: 'Trạng thái',
      dataIndex: 'status',
      key: 'status',
      render: (st: number) => {
        return st === 1
          ? (
            <Tag color="green">Hoạt động</Tag>
            )
          : (
            <Tag color="red">Không hoạt động</Tag>
            )
      }
    },
    {
      title: 'Ngày tham gia',
      dataIndex: 'createdAt',
      key: 'createdAt',
      sorter: true,
      width: 130,
      render: (value: string) => {
        if (!value) {
          return '—'
        }

        return new Date(value).toLocaleDateString('vi-VN')
      }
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

          <Tooltip title="Xóa tài khoản">
            <Popconfirm
              title={`Bạn có chắc muốn xóa tài khoản "${record.userName}"?`}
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
    <Table<IUser>
      rowKey="id"
      columns={columns}
      dataSource={users}
      loading={loading}
      onChange={onTableChange}
      pagination={{
        current: page,
        pageSize: pageSize,
        total: total,
        showSizeChanger: true,
        pageSizeOptions: ['10', '20', '50', '100'],
        showTotal: (totalCount) => `Tổng cộng ${totalCount} người dùng`
      }}
    />
  )
}

export default UserTable
