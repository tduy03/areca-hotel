import { useState } from 'react'
import { Button, Input, Select } from 'antd'
import { notify } from 'src/utils/notify.util'
import { ENotify } from 'src/constants/enum'
import { PlusOutlined, SearchOutlined } from '@ant-design/icons'
import { useUsers } from './hooks/useUsers'
import { useUserCrud } from './hooks/useUserCrud'
import UserTable from './components/UserTable'
import UserDetailModal from './components/UserDetailModal'
import UserCreatePage from './page/UserCreatePage'
import UserEditPage from './page/UserEditPage'
import { USER_STATUS_OPTIONS } from './constants/user.constants'
import { IUser } from './types/user.types'
import { getProfile } from 'src/store/selectors'
import { useSelector } from 'react-redux'
import { useRoleOptions } from './hooks/useRoleOptions'
import { useDepartmentOptions } from './hooks/useDepartmentOptions'
import { audit } from '../../utils/audit'

type UserPageView = 'list' | 'create' | 'edit'

const Users = () => {
  const [view, setView] = useState<UserPageView>('list')
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null)
  const [detailModalOpen, setDetailModalOpen] = useState(false)
  const [selectedUser, setSelectedUser] = useState<IUser | null>(null)
  const profile = useSelector(getProfile)
  const permissions = profile?.permissions || []
  const isSuperAdmin = profile?.roles?.some(role => role.code === 'SUPER_ADMIN')
  const can = (permission: string) => Boolean(isSuperAdmin || permissions.includes(permission))

  const {
    users,
    loading,
    page,
    pageSize,
    total,
    keyword,
    status,
    roleCode,
    departmentId,
    hasActiveFilters,
    onSearch,
    onStatusChange,
    onRoleChange,
    onDepartmentChange,
    onTableChange,
    onResetFilters,
    refetch
  } = useUsers()

  const { deleteUser, toggleUserStatus, loading: actionLoading } = useUserCrud()
  const { options: roleOptions, loading: roleLoading } = useRoleOptions()
  const { options: departmentOptions, loading: departmentLoading } = useDepartmentOptions()

  const handleOpenCreate = () => {
    setView('create')
  }

  const handleOpenEdit = (user: IUser) => {
    setSelectedUserId(user.id)
    setView('edit')
  }

  const handleViewDetail = (user: IUser) => {
    setSelectedUser(user)
    setDetailModalOpen(true)
  }

  const handleToggleStatus = async (user: IUser) => {
    try {
      await toggleUserStatus(user.id, user.status)
      const nextStatus = user.status === 1 ? 0 : 1
      notify({
        type: ENotify.SUCCESS,
        message:
        user.status === 1
          ? `Đã khóa tài khoản "${user.userName}"`
          : `Đã mở khóa tài khoản "${user.userName}"`
      })
      audit('Người dùng', user.status === 1 ? 'Khóa tài khoản' : 'Mở khóa tài khoản', user.userName)
      refetch()

      if (selectedUser && selectedUser.id === user.id) {
        setSelectedUser({ ...selectedUser, status: nextStatus })
      }
    } catch (error: any) {
      notify({
        type: ENotify.ERROR,
        message:
        error?.response?.data?.message || 'Cập nhật trạng thái thất bại'
      })
    }
  }

  const handleDelete = async (user: IUser) => {
    try {
      await deleteUser(user.id)
      notify({ type: ENotify.SUCCESS, message: `Đã xóa tài khoản "${user.userName}"` })
      audit('Người dùng', 'Xóa tài khoản', user.userName)
      refetch()

      if (detailModalOpen && selectedUser?.id === user.id) {
        setDetailModalOpen(false)
        setSelectedUser(null)
      }
    } catch (error: any) {
      notify({
        type: ENotify.ERROR,
        message:
        error?.response?.data?.message || 'Xóa tài khoản thất bại'
      })
    }
  }

  const handleBackToList = () => {
    setView('list')
    setSelectedUserId(null)
    refetch()
  }

  // Render Create User Page
  if (view === 'create') {
    return <UserCreatePage onBack={handleBackToList}/>
  }

  // Render Edit User Page
  if (view === 'edit' && selectedUserId) {
    return (
      <UserEditPage
        userId={selectedUserId}
        onBack={handleBackToList}
        canChangeStatus={can('USERS_STATUS')}
      />
    )
  }

  // Render User List Page
  return (
    <>
      <div className="page-heading">
        <div>
          <h1>Quản lý người dùng</h1>
          <p>Hệ thống quản lý tài khoản nhân sự, phân quyền vai trò và trạng thái hoạt động tại Areca Resort & Spa.</p>
        </div>
        <div className="page-heading-stats">
          <span className="resort-badge-pill">
            Tổng tài khoản: <strong>{total}</strong>
          </span>
        </div>
      </div>

      <div className="toolbar">
        <Input
          placeholder="Tìm kiếm tài khoản, họ tên, email, SĐT..."
          prefix={<SearchOutlined/>}
          value={keyword}
          onChange={(e) => onSearch(e.target.value)}
          allowClear
          style={{ maxWidth: 360 }}
        />

        <Select
          placeholder="Tất cả vai trò"
          allowClear
          value={roleCode}
          onChange={onRoleChange}
          style={{ minWidth: 160 }}
          loading={roleLoading}
          options={roleOptions}
        />

        <Select
          placeholder="Tất cả phòng ban"
          allowClear
          value={departmentId}
          onChange={onDepartmentChange}
          style={{ minWidth: 190 }}
          loading={departmentLoading}
          options={departmentOptions}
          showSearch
          optionFilterProp="label"
        />

        <Select
          placeholder="Tất cả trạng thái"
          allowClear
          value={status}
          onChange={onStatusChange}
          style={{ minWidth: 170 }}
          options={USER_STATUS_OPTIONS}
        />

        {hasActiveFilters && (
          <Button onClick={onResetFilters}>
            Đặt lại bộ lọc
          </Button>
        )}

        <Button
          type="primary"
          icon={<PlusOutlined/>}
          disabled={!can('USERS_CREATE')}
          onClick={handleOpenCreate}
        >
          Thêm người dùng
        </Button>
      </div>

      <section className="panel table-panel">
        <UserTable
          users={users}
          loading={loading}
          page={page}
          pageSize={pageSize}
          total={total}
          onTableChange={onTableChange}
          onViewDetail={handleViewDetail}
          onEdit={handleOpenEdit}
          onToggleStatus={handleToggleStatus}
          onDelete={handleDelete}
          canUpdate={can('USERS_UPDATE')}
          canChangeStatus={can('USERS_STATUS')}
          canDelete={can('USERS_DELETE')}
        />
      </section>

      <UserDetailModal
        open={detailModalOpen}
        user={selectedUser}
        loading={actionLoading}
        onClose={() => {
          setDetailModalOpen(false)
          setSelectedUser(null)
        }}
        onEdit={handleOpenEdit}
        onToggleStatus={handleToggleStatus}
        canUpdate={can('USERS_UPDATE')}
        canChangeStatus={can('USERS_STATUS')}
      />
    </>
  )
}

export default Users
