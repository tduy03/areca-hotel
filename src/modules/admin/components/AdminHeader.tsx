import { FC } from 'react'
import {
  BellOutlined,
  DownOutlined,
  MenuFoldOutlined
} from '@ant-design/icons'

import { Badge, Button } from 'antd'
import { useSelector } from 'react-redux'
import { getProfile } from 'src/store/selectors'

interface AdminHeaderProps {
  title: string
  onOpenMenu: () => void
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
  onOpenMenu
}) => {
  const profile = useSelector(getProfile)
  const displayName = profile?.fullName || profile?.name || profile?.userName || ''
  const initials = getInitials(displayName)

  return (
    <header>
      <Button
        className="menu-btn"
        type="text"
        icon={<MenuFoldOutlined/>}
        onClick={onOpenMenu}
      />

      <div className="breadcrumb">
        <span>
          Quản trị hệ thống
        </span>

        <DownOutlined/>

        <b>
          {title}
        </b>
      </div>

      <div className="header-right">
        <Badge dot={false}>
          <Button
            type="text"
            icon={<BellOutlined/>}
          />
        </Badge>

        <span className="header-avatar">
          {initials || 'QT'}
        </span>
      </div>
    </header>
  )
}

export default AdminHeader
