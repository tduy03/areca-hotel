import { FC, useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useHistory, useLocation } from 'react-router-dom'
import { Drawer } from 'antd'
import './style.scss'
import AdminLayout from './components/AdminLayout'
import AdminSidebar from './components/AdminSidebar'
import AdminHeader from './components/AdminHeader'
import {
  ADMIN_MENU
} from './constants/admin-menu'
import AdminNavigation from './components/AdminNavigation'
import Dashboard from './pages/dashboard'
import Users from './pages/users'
import Permissions from './pages/permissions'
import SystemLogsPage from './pages/logs'
import { AUTH_GET_PROFILE, AUTH_LOGOUT } from 'src/store/types'
import { getProfile } from 'src/store/selectors'
import { Forbidden } from 'src/modules/core/components/403'
import { canAccessSection } from './constants/permissions'
import type { AdminPathSection, AdminSection } from './types'

const sectionPaths: Record<AdminPathSection, string> = {
  overview: '/admin',
  users: '/admin/user',
  permissions: '/admin/permission',
  logs: '/admin/logs'
}

const pathSections: Record<string, AdminSection> = Object.entries(sectionPaths)
  .reduce((result, [section, path]) => ({ ...result, [path]: section as AdminSection }), {})

const Admin: FC = () => {
  const dispatch = useDispatch()
  const history = useHistory()
  const location = useLocation()
  const [section, setSection] = useState<AdminSection>(
    pathSections[location.pathname] || 'overview'
  )
  const [drawer, setDrawer] = useState(false)
  const title = ADMIN_MENU.find((x) => x.key === section)?.label || ''
  const profile = useSelector(getProfile)

  useEffect(() => {
    dispatch({ type: AUTH_GET_PROFILE })
  }, [dispatch])

  useEffect(() => {
    setSection(pathSections[location.pathname] || 'overview')
  }, [location.pathname])

  const handleChangeSection = (
    nextSection: AdminSection
  ) => {
    setSection(nextSection)
    history.push(sectionPaths[nextSection as AdminPathSection] ?? '/admin')
    setDrawer(false)
  }

  const renderContent = () => {
    if (!canAccessSection(profile, section)) {
      return <Forbidden/>
    }

    switch (section) {
      case 'overview':
        return <Dashboard/>

      case 'users':
        return <Users/>

      case 'permissions':
        return <Permissions/>

      case 'logs':
        return <SystemLogsPage/>

      default:
        return null
    }
  }

  return (
    <AdminLayout>
      <AdminSidebar
        activeSection={section}
        onChangeSection={handleChangeSection}
        onLogout={() => dispatch({ type: AUTH_LOGOUT })}
      />
      <Drawer
        placement="left"
        width={275}
        closable={false}
        open={drawer}
        onClose={() => setDrawer(false)}
      >
        <AdminNavigation
          activeSection={section}
          onChangeSection={handleChangeSection}
        />
      </Drawer>
      <main>
        <AdminHeader
          title={title}
          onOpenMenu={() => setDrawer(true)}
        />
        <div className="admin-content">
          {renderContent()}
        </div>
      </main>
    </AdminLayout>
  )
}

export default Admin
