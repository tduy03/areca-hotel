import { FC } from 'react'
import {
  BellOutlined,
  CrownOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  RightOutlined
} from '@ant-design/icons'
import { Badge, Button, Tooltip } from 'antd'
import { useSelector } from 'react-redux'
import { getProfile } from 'src/store/selectors'

interface AdminHeaderProps {
  title: string
  collapsed?: boolean
  onToggleSidebar: () => void
}

const getInitials = (name?: string): string => {
  const clean = (name || 'QT').trim()
  const parts = clean.split(/\s+/).filter(Boolean)
  const source = parts.length >= 2 ? parts.slice(-2) : parts
  const initials = source
    .map((part) => part.charAt(0).toUpperCase())
    .join('')
  return initials || 'QT'
}

const AdminHeader: FC<AdminHeaderProps> = ({
  title,
  collapsed = false,
  onToggleSidebar
}) => {
  const profile = useSelector(getProfile)
  const displayName = profile?.fullName || profile?.name || profile?.userName || 'Quản trị viên'
  const roleName = profile?.roles?.[0]?.name || profile?.role || 'Nhân sự quản trị'
  const initials = getInitials(displayName)

  return (
    <header className="admin-header">
      <div className="header-left">
        {/* Nút Toggle / Collapse Sidebar */}
        <Tooltip title={collapsed ? 'Mở rộng thanh bên' : 'Thu gọn thanh bên'}>
          <Button
            className="menu-btn"
            type="text"
            icon={collapsed ? <MenuUnfoldOutlined/> : <MenuFoldOutlined/>}
            onClick={onToggleSidebar}
            aria-label={collapsed ? 'Mở rộng menu' : 'Thu gọn menu'}
          />
        </Tooltip>

        <div className="breadcrumb">
          <span className="breadcrumb-brand">
            <CrownOutlined style={{ color: '#e8a700', marginRight: 6 }}/>
            Areca Resort
          </span>

          <RightOutlined className="breadcrumb-arrow"/>

          <span className="breadcrumb-parent">Bảng điều khiển</span>

          <RightOutlined className="breadcrumb-arrow"/>

          <b className="breadcrumb-active">
            {title}
          </b>
        </div>
      </div>

      <div className="header-right">
        {/* Thông báo */}
        <Tooltip title="Thông báo hệ thống">
          <Badge count={2} size="small" offset={[-2, 4]}>
            <Button
              type="text"
              icon={<BellOutlined/>}
              className="header-icon-btn"
            />
          </Badge>
        </Tooltip>

        {/* Thông tin người dùng */}
        <div className="header-user-badge">
          <span className="header-avatar">
            {initials}
          </span>
          <div className="header-user-info">
            <span className="header-user-name">{displayName}</span>
            <small className="header-user-role">{roleName}</small>
          </div>
        </div>
      </div>
    </header>
  )
}

export default AdminHeader
