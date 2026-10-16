import { FC } from 'react'
import { LogoutOutlined } from '@ant-design/icons'
import { Button } from 'antd'
import { useSelector } from 'react-redux'
import { getProfile } from 'src/store/selectors'
import { AdminSection } from '../constants/admin-menu'
import AdminNavigation from './AdminNavigation'

interface AdminSidebarProps {
  activeSection: AdminSection
  onChangeSection: (
    section: AdminSection
  ) => void
  onLogout: () => void
}

const AdminSidebar: FC<AdminSidebarProps> = ({
  activeSection,
  onChangeSection,
  onLogout
}) => {
  const profile = useSelector(getProfile)
  const displayName = profile?.fullName || profile?.name || profile?.userName || 'Người dùng'
  const roleName = profile?.roles?.[0]?.name || profile?.role || 'Chưa có vai trò'
  const initials = displayName
    .split(' ')
    .filter(Boolean)
    .slice(-2)
    .map((part) => part[0])
    .join('')
    .toUpperCase()

  return (
    <aside>
      <div className="brand">
        <span className="brand__mark">VH</span>
        <div className="brand__text">
          <b>VDCD HOTEL</b>
          <small>Quản trị khách sạn</small>
        </div>
      </div>

      <AdminNavigation
        activeSection={activeSection}
        onChangeSection={onChangeSection}
      />

      <div className="admin-profile">
        <span>{initials}</span>

        <div>
          <b>{displayName}</b>
          <small>{roleName}</small>
        </div>

        <Button
          type="text"
          icon={<LogoutOutlined/>}
          aria-label="Đăng xuất"
          title="Đăng xuất"
          onClick={onLogout}
        >
          Đăng xuất
        </Button>
      </div>
    </aside>
  )
}

export default AdminSidebar
