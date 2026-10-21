import { FC } from 'react'
import {
  ApartmentOutlined,
  CalendarOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  EditOutlined,
  LockOutlined,
  MailOutlined,
  PhoneOutlined,
  SafetyCertificateOutlined,
  UnlockOutlined,
  UserOutlined
} from '@ant-design/icons'
import {
  Avatar,
  Button,
  Descriptions,
  Modal,
  Popconfirm,
  Space,
  Tag
} from 'antd'

import { IUser } from '../types/user.types'

interface UserDetailModalProps {
  open: boolean
  user: IUser | null
  loading?: boolean
  onClose: () => void
  onEdit: (user: IUser) => void
  onToggleStatus: (user: IUser) => void
  canUpdate: boolean
  canChangeStatus: boolean
}

const UserDetailModal: FC<UserDetailModalProps> = ({
  open,
  user,
  loading = false,
  onClose,
  onEdit,
  onToggleStatus,
  canUpdate,
  canChangeStatus
}) => {
  if (!user) return null

  const isLocked = user.status !== 1

  return (
    <Modal
      title="Chi tiết tài khoản người dùng"
      open={open}
      onCancel={onClose}
      width={700}
      footer={[
        <Button key="close" onClick={onClose}>
          Đóng
        </Button>,
        <Popconfirm
          key="status"
          title={
            isLocked
              ? 'Bạn có chắc chắn muốn mở khóa tài khoản này?'
              : 'Bạn có chắc chắn muốn khóa tài khoản này?'
          }
          okText={isLocked ? 'Mở khóa' : 'Khóa'}
          cancelText="Hủy"
          onConfirm={() => onToggleStatus(user)}
        >
          <Button
            danger={!isLocked}
            icon={isLocked ? <UnlockOutlined/> : <LockOutlined/>}
            loading={loading}
            disabled={!canChangeStatus}
          >
            {isLocked ? 'Mở khóa tài khoản' : 'Khóa tài khoản'}
          </Button>
        </Popconfirm>,
        <Button
          key="edit"
          type="primary"
          icon={<EditOutlined/>}
          disabled={!canUpdate}
          onClick={() => {
            onClose()
            onEdit(user)
          }}
        >
          Chỉnh sửa
        </Button>
      ]}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 16,
          padding: '16px 0 20px',
          borderBottom: '1px solid #f0f0f0',
          marginBottom: 20
        }}
      >
        <Avatar
          size={64}
          icon={<UserOutlined/>}
          style={{
            backgroundColor: user.status === 1 ? '#1890ff' : '#ff4d4f',
            fontSize: 24,
            fontWeight: 'bold'
          }}
        >
          {user.fullName ? user.fullName.charAt(0).toUpperCase() : user.userName.charAt(0).toUpperCase()}
        </Avatar>
        <div style={{ flex: 1 }}>
          <h2 style={{ margin: '0 0 4px', fontSize: 18, color: '#1f2937' }}>
            {user.fullName || user.userName}
          </h2>
          <Space size="middle">
            <span style={{ color: '#6b7280', fontSize: 13 }}>
              @{user.userName}
            </span>
            {user.status === 1
              ? (
                <Tag color="green" icon={<CheckCircleOutlined/>}>
                  Đang hoạt động
                </Tag>
                )
              : (
                <Tag color="red" icon={<CloseCircleOutlined/>}>
                  Đang bị khóa
                </Tag>
                )}
          </Space>
        </div>
      </div>

      <Descriptions column={2} bordered size="small">
        <Descriptions.Item label="Mã ID">
          <strong>#{user.id}</strong>
        </Descriptions.Item>

        <Descriptions.Item label="Tên đăng nhập">
          <span style={{ fontFamily: 'monospace', fontWeight: 600, color: '#123e6b' }}>
            {user.userName}
          </span>
        </Descriptions.Item>

        <Descriptions.Item label="Họ và tên">
          {user.fullName || '—'}
        </Descriptions.Item>

        <Descriptions.Item label="Vai trò">
          {user.roles?.length
            ? (
              <Space wrap size={[0, 4]}>
                {user.roles.map((r) => (
                  <Tag
                    color={r.code === 'SUPER_ADMIN' ? 'gold' : 'blue'}
                    icon={<SafetyCertificateOutlined/>}
                    key={r.id}
                  >
                    {r.name || r.code}
                  </Tag>
                ))}
              </Space>
              )
            : (
                '—'
              )}
        </Descriptions.Item>

        <Descriptions.Item label="Email">
          {user.email
            ? (
              <Space>
                <MailOutlined style={{ color: '#8c8c8c' }}/>
                <a href={`mailto:${user.email}`}>{user.email}</a>
              </Space>
              )
            : (
                '—'
              )}
        </Descriptions.Item>

        <Descriptions.Item label="Số điện thoại">
          {user.phone
            ? (
              <Space>
                <PhoneOutlined style={{ color: '#8c8c8c' }}/>
                <a href={`tel:${user.phone}`}>{user.phone}</a>
              </Space>
              )
            : (
                '—'
              )}
        </Descriptions.Item>

        <Descriptions.Item label="Phòng ban">
          {user.departmentName
            ? (
              <Space>
                <ApartmentOutlined style={{ color: '#8c8c8c' }}/>
                <Tag color="geekblue">{user.departmentName}</Tag>
              </Space>
              )
            : (
              <span style={{ color: '#bfbfbf' }}>Chưa phân ban</span>
              )}
        </Descriptions.Item>

        <Descriptions.Item label="Ngày tạo">
          <Space>
            <CalendarOutlined style={{ color: '#8c8c8c' }}/>
            {user.createdAt
              ? new Date(user.createdAt).toLocaleString('vi-VN')
              : '—'}
          </Space>
        </Descriptions.Item>

        <Descriptions.Item label="Cập nhật lần cuối">
          {user.updatedAt
            ? new Date(user.updatedAt).toLocaleString('vi-VN')
            : 'Chưa cập nhật'}
        </Descriptions.Item>
      </Descriptions>
    </Modal>
  )
}

export default UserDetailModal
