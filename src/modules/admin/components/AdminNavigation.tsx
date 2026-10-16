import { FC } from 'react'
import { useSelector } from 'react-redux'

import {
  ADMIN_MENU,
  AdminSection
} from '../constants/admin-menu'
import { getProfile } from 'src/store/selectors'
import { canAccessSection } from '../constants/permissions'

interface AdminNavigationProps {
  activeSection: AdminSection
  onChangeSection: (
    section: AdminSection
  ) => void
}

const AdminNavigation: FC<AdminNavigationProps> = ({
  activeSection,
  onChangeSection
}) => {
  const profile = useSelector(getProfile)

  const visibleItems = ADMIN_MENU.filter((item) => canAccessSection(profile, item.key))

  return (
    <div className="admin-nav">
      {visibleItems.map((item) => (
        <button
          key={item.key}
          className={activeSection === item.key ? 'active' : ''}
          onClick={() => onChangeSection(item.key)}
        >
          <span>{item.icon}</span>
          <b>{item.label}</b>
        </button>
      ))}
    </div>
  )
}

export default AdminNavigation
