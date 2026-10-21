import { FC } from 'react'
import {
  CrownOutlined,
  HomeOutlined,
  LogoutOutlined
} from '@ant-design/icons'
import { Button, Tooltip } from 'antd'
import { useSelector } from 'react-redux'
import { getProfile } from 'src/store/selectors'
import { AdminSection } from '../constants/admin-menu'
import AdminNavigation from './AdminNavigation'
import useWebsiteSettings from '../../../hooks/useWebsiteSettings'

interface AdminSidebarProps {
  activeSection: AdminSection
  onChangeSection: (section: AdminSection) => void
  onLogout: () => void
  collapsed?: boolean
}

const AdminSidebar: FC<AdminSidebarProps> = ({
  activeSection,
  onChangeSection,
  onLogout,
  collapsed = false
}) => {
  const profile = useSelector(getProfile)
  const settings = useWebsiteSettings()
  const displayName = profile?.fullName || profile?.name || profile?.userName || 'Quản trị viên'
  const roleName = profile?.roles?.[0]?.name || profile?.role || 'Quản lý vận hành'
  const initials = displayName
    .split(' ')
    .filter(Boolean)
    .slice(-2)
    .map((part) => part[0])
    .join('')
    .toUpperCase() || 'AR'

  return (
    <aside className={`admin-sidebar ${collapsed ? 'is-collapsed' : ''}`}>
      {/* Brand Header */}
      <div className="brand">
        <div className="brand__mark" title={settings.brandName || 'Areca Resort & Spa'} style={settings.logoUrl ? { background: 'transparent', boxShadow: 'none', padding: 0 } : undefined}>
          {settings.logoUrl ? <img src={settings.logoUrl} alt="Logo" style={{ width: '100%', height: '100%', objectFit: 'contain' }} /> : <CrownOutlined/>}
        </div>
        {!collapsed && (
          <div className="brand__text">
            <b>{settings.brandName || 'Areca Resort'}</b>
            <small>{settings.slogan || 'HỆ THỐNG QUẢN TRỊ 5 SAO'}</small>
          </div>
        )}
      </div>

      {/* Quick link to website */}
      <div className="sidebar-shortcut">
        <Tooltip title={collapsed ? 'Trang chủ khách sạn' : ''} placement="right">
          <a href="/" className="sidebar-home-btn" title="Chuyển về trang chủ khách sạn">
            <HomeOutlined/>
            {!collapsed && <span>Trang chủ khách sạn</span>}
          </a>
        </Tooltip>
      </div>

      {/* Navigation menu */}
      <div className="sidebar-nav-container">
        {!collapsed && <div className="sidebar-nav-title">DANH MỤC QUẢN TRỊ</div>}
        <AdminNavigation
          activeSection={activeSection}
          onChangeSection={onChangeSection}
          collapsed={collapsed}
        />
      </div>

      {/* Profile & Logout Footer */}
      <div className="admin-profile">
        <Tooltip title={collapsed ? `${displayName} (${roleName})` : ''} placement="right">
          <span className="admin-profile__avatar">{initials}</span>
        </Tooltip>

        {!collapsed && (
          <div className="admin-profile__meta">
            <b title={displayName}>{displayName}</b>
            <small>{roleName}</small>
          </div>
        )}

        <Tooltip title="Đăng xuất khỏi hệ thống">
          <Button
            type="text"
            icon={<LogoutOutlined/>}
            aria-label="Đăng xuất"
            onClick={onLogout}
            className="admin-profile__logout"
          />
        </Tooltip>
      </div>
    </aside>
  )
}

export default AdminSidebar
