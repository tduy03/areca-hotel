import {
  DeleteOutlined,
  EditOutlined,
  EyeOutlined,
  LockOutlined,
  UnlockOutlined
} from '@ant-design/icons'
import { Button, Popconfirm, Space, Table, Tag, Tooltip } from 'antd'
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
  onToggleStatus: (user: IUser) => void
  onDelete: (user: IUser) => void
  canUpdate: boolean
  canChangeStatus: boolean
  canDelete: boolean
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
  onToggleStatus,
  onDelete,
  canUpdate,
  canChangeStatus,
  canDelete
}: UserTableProps) => {
  const columns: ColumnsType<IUser> = [
    {
      title: 'STT',
      key: 'index',
      width: 70,
      align: 'center',
      render: (_, __, index) => (page - 1) * pageSize + index + 1
    },
    {
      title: 'Người dùng',
      dataIndex: 'userName',
      key: 'userName',
      sorter: true,
      render: (v) => (
        <span style={{ fontWeight: 600, color: '#1e4752' }}>{v}</span>
      )
    },
    {
      title: 'Họ và tên',
      dataIndex: 'fullName',
      key: 'fullName',
      sorter: true
    },
    {
      title: 'Email',
      dataIndex: 'email',
      key: 'email',
      render: (v) => v || '—'
    },
    {
      title: 'Số điện thoại',
      dataIndex: 'phone',
      key: 'phone',
      render: (v) => v || '—'
    },
    {
      title: 'Vai trò',
      dataIndex: 'roles',
      key: 'roles',
      render: (roles: IUser['roles']) => {
        if (!roles?.length) {
          return '—'
        }

        return (
          <Space wrap size={[0, 4]}>
            {roles.map((role) => (
              <Tag color={role.code === 'SUPER_ADMIN' ? 'gold' : 'blue'} key={role.id}>
                {role.name || role.code}
              </Tag>
            ))}
          </Space>
        )
      }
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
      title: 'Ngày tạo',
      dataIndex: 'createdAt',
      key: 'createdAt',
      sorter: true,
      render: (value: string) => {
        if (!value) {
          return '—'
        }

        return new Date(value).toLocaleString('vi-VN')
      }
    },
    {
      title: 'Thao tác',
      key: 'actions',
      width: 170,
      align: 'center',
      render: (_, record) => {
        const isLocked = record.status !== 1

        return (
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

            <Tooltip title={isLocked ? 'Mở khóa tài khoản' : 'Khóa tài khoản'}>
              <Popconfirm
                title={
                  isLocked
                    ? `Mở khóa tài khoản "${record.userName}"?`
                    : `Khóa tài khoản "${record.userName}"?`
                }
                okText={isLocked ? 'Mở khóa' : 'Khóa'}
                cancelText="Hủy"
                onConfirm={() => onToggleStatus(record)}
              >
                <Button
                  type="text"
                  size="small"
                  disabled={!canChangeStatus}
                  icon={
                    isLocked
                      ? (
                        <UnlockOutlined style={{ color: '#52c41a' }}/>
                        )
                      : (
                        <LockOutlined style={{ color: '#ff4d4f' }}/>
                        )
                  }
                />
              </Popconfirm>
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
