import { FC, useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useHistory, useLocation } from 'react-router-dom'
import { Drawer } from 'antd'
import { CrownOutlined } from '@ant-design/icons'
import './style.scss'
import AdminLayout from './components/AdminLayout'
import AdminSidebar from './components/AdminSidebar'
import AdminHeader from './components/AdminHeader'
import { ADMIN_MENU, AdminMenuItem } from './constants/admin-menu'
import AdminNavigation from './components/AdminNavigation'
import Dashboard from './pages/dashboard'
import Users from './pages/users'
import Permissions from './pages/permissions'
import SystemLogsPage from './pages/logs'
import RoomTypesPage from './pages/room-types'
import RoomsPage from './pages/rooms'
import RoomPricesPage from './pages/room-prices'
import RoomCalendarPage from './pages/room-calendar'
import SystemConfigPage from './pages/system-config'
import BookingsPage from './pages/bookings'
import DepartmentsPage from './pages/departments'
import CustomersPage from './pages/customers'
import OperationsPage from './pages/operations'
import { AUTH_GET_PROFILE, AUTH_LOGOUT } from 'src/store/types'
import { getProfile } from 'src/store/selectors'
import { Forbidden } from 'src/modules/core/components/403'
import { canAccessSection } from './constants/permissions'
import type { AdminPathSection, AdminSection } from './types'

const sectionPaths: Record<AdminPathSection, string> = {
  overview: '/admin',
  'hotel-management': '/admin', // parent group — no own page, defaults to overview
  users: '/admin/user',
  permissions: '/admin/permission',
  logs: '/admin/logs',
  'room-types': '/admin/room-types',
  rooms: '/admin/rooms',
  'room-prices': '/admin/room-prices',
  'room-calendar': '/admin/room-calendar',
  'system-settings': '/admin',
  'website-settings': '/admin/settings/general',
  'contact-settings': '/admin/settings/contact',
  'home-settings': '/admin/settings/home',
  'about-settings': '/admin/settings/about',
  'service-settings': '/admin/settings/services',
  'news-settings': '/admin/settings/news',
  'faq-settings': '/admin/settings/faq',
  'gallery-settings': '/admin/settings/media',
  bookings: '/admin/bookings',
  operations: '/admin/operations',
  departments: '/admin/departments',
  customers: '/admin/customers'
}

const pathSections: Record<string, AdminSection> = Object.entries(sectionPaths)
  .reduce((result, [section, path]) => {
    // Don't overwrite 'overview' with 'hotel-management' for '/admin'
    if (section === 'hotel-management' || section === 'system-settings') return result
    return { ...result, [path]: section as AdminSection }
  }, {})

/** Flatten all menu items (including children) for label lookup */
const flattenMenu = (items: AdminMenuItem[]): AdminMenuItem[] =>
  items.flatMap((item) => [item, ...(item.children ? flattenMenu(item.children) : [])])

const ALL_MENU_ITEMS = flattenMenu(ADMIN_MENU)

const Admin: FC = () => {
  const dispatch = useDispatch()
  const history = useHistory()
  const location = useLocation()
  const [section, setSection] = useState<AdminSection>(
    pathSections[location.pathname] || 'overview'
  )
  const [collapsed, setCollapsed] = useState(false)
  const [drawer, setDrawer] = useState(false)

  const title = ALL_MENU_ITEMS.find((x) => x.key === section)?.label || ''
  const profile = useSelector(getProfile)

  useEffect(() => {
    dispatch({ type: AUTH_GET_PROFILE })
  }, [dispatch])

  useEffect(() => {
    setSection(pathSections[location.pathname] || 'overview')
  }, [location.pathname])

  const handleChangeSection = (nextSection: AdminSection) => {
    // Clicking the parent group just toggles it — navigation handled in AdminNavigation
    if (nextSection === 'hotel-management' || nextSection === 'system-settings') return
    setSection(nextSection)
    history.push(sectionPaths[nextSection as AdminPathSection] ?? '/admin')
    setDrawer(false)
  }

  const handleToggleSidebar = () => {
    if (window.innerWidth <= 1024) {
      setDrawer((prev) => !prev)
    } else {
      setCollapsed((prev) => !prev)
    }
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
      case 'room-types':
        return <RoomTypesPage/>
      case 'rooms':
        return <RoomsPage/>
      case 'room-prices':
        return <RoomPricesPage/>
      case 'room-calendar':
        return <RoomCalendarPage/>
      case 'website-settings':
      case 'contact-settings':
      case 'home-settings':
      case 'about-settings':
      case 'service-settings':
      case 'news-settings':
      case 'faq-settings':
      case 'gallery-settings':
        return <SystemConfigPage section={section}/>
      case 'bookings':
        return <BookingsPage/>
      case 'departments':
        return <DepartmentsPage/>
      case 'customers':
        return <CustomersPage/>
      case 'operations':
        return <OperationsPage/>
      default:
        return <Dashboard/>
    }
  }

  return (
    <AdminLayout collapsed={collapsed}>
      <AdminSidebar
        activeSection={section}
        onChangeSection={handleChangeSection}
        onLogout={() => dispatch({ type: AUTH_LOGOUT })}
        collapsed={collapsed}
      />

      <Drawer
        placement="left"
        width={275}
        closable
        open={drawer}
        onClose={() => setDrawer(false)}
        className="admin-mobile-drawer"
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <CrownOutlined style={{ color: '#e8a700', fontSize: 18 }}/>
            <span style={{ fontWeight: 700, color: '#0f291e' }}>Areca Resort</span>
          </div>
        }
      >
        <AdminNavigation
          activeSection={section}
          onChangeSection={handleChangeSection}
        />
      </Drawer>

      <main>
        <AdminHeader
          title={title}
          collapsed={collapsed}
          onToggleSidebar={handleToggleSidebar}
        />
        <div className="admin-content">
          {renderContent()}
        </div>
      </main>
    </AdminLayout>
  )
}

export default Admin
