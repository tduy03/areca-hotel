import { FC, useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import { Tooltip } from 'antd'
import { DownOutlined } from '@ant-design/icons'

import { ADMIN_MENU, AdminMenuItem, AdminSection } from '../constants/admin-menu'
import { getProfile } from 'src/store/selectors'
import { canAccessSection } from '../constants/permissions'

interface AdminNavigationProps {
  activeSection: AdminSection
  onChangeSection: (section: AdminSection) => void
  collapsed?: boolean
}

const HOTEL_CHILDREN_KEYS: AdminSection[] = ['room-types', 'rooms', 'room-prices', 'room-calendar']

const AdminNavigation: FC<AdminNavigationProps> = ({
  activeSection,
  onChangeSection,
  collapsed = false
}) => {
  const profile = useSelector(getProfile)

  // Auto-open hotel group when a child is active
  const [openGroups, setOpenGroups] = useState<AdminSection[]>(() =>
    ADMIN_MENU.filter(item => item.children?.some(child => child.key === activeSection)).map(item => item.key)
  )
  useEffect(() => {
    const parent = ADMIN_MENU.find(item => item.children?.some(child => child.key === activeSection))
    if (parent) setOpenGroups(current => current.includes(parent.key) ? current : [...current, parent.key])
  }, [activeSection])

  const toggleGroup = (key: AdminSection) => {
    setOpenGroups((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    )
  }

  const renderItem = (item: AdminMenuItem): React.ReactNode => {
    if (!canAccessSection(profile, item.key)) {
      // For parent groups: check if at least one child is accessible
      if (item.children) {
        const hasAccessibleChild = item.children.some((c) => canAccessSection(profile, c.key))
        if (!hasAccessibleChild) return null
      } else {
        return null
      }
    }

    // ── Parent with children (collapsible group) ──
    if (item.children) {
      const visibleChildren = item.children.filter((c) => canAccessSection(profile, c.key))
      if (visibleChildren.length === 0) return null

      const isOpen = openGroups.includes(item.key)
      const hasActiveChild = visibleChildren.some((c) => c.key === activeSection)

      if (collapsed) {
        // In collapsed mode: show children as individual tooltip buttons
        return (
          <div key={item.key}>
            <div
              style={{
                margin: '6px 10px',
                height: 1,
                background: '#e8ecf2',
                borderRadius: 1
              }}
            />
            {visibleChildren.map((child) => (
              <Tooltip title={child.label} placement="right" key={child.key}>
                <button
                  className={activeSection === child.key ? 'active' : ''}
                  onClick={() => onChangeSection(child.key)}
                  aria-label={child.label}
                >
                  <span>{child.icon}</span>
                </button>
              </Tooltip>
            ))}
          </div>
        )
      }

      return (
        <div key={item.key} className="admin-nav__group">
          {/* Parent trigger button */}
          <button
            className={`admin-nav__group-trigger${hasActiveChild ? ' has-active' : ''}${isOpen ? ' is-open' : ''}`}
            onClick={() => toggleGroup(item.key)}
            aria-expanded={isOpen}
          >
            <span className="admin-nav__group-icon">{item.icon}</span>
            <b>{item.label}</b>
            <span
              className="admin-nav__group-arrow"
              style={{
                marginLeft: 'auto',
                fontSize: 10,
                transition: 'transform 0.22s',
                transform: isOpen ? 'rotate(0deg)' : 'rotate(-90deg)',
                opacity: 0.5,
                flexShrink: 0
              }}
            >
              <DownOutlined/>
            </span>
          </button>

          {/* Children submenu */}
          <div
            className="admin-nav__group-children"
            style={{
              overflow: 'hidden',
              maxHeight: isOpen ? visibleChildren.length * 52 : 0,
              transition: 'max-height 0.25s ease',
              background: 'rgba(22,119,255,0.03)',
              borderLeft: '2px solid #d6e4ff',
              marginLeft: 16,
              borderRadius: '0 0 0 4px'
            }}
          >
            {visibleChildren.map((child) => (
              <button
                key={child.key}
                className={activeSection === child.key ? 'active' : ''}
                onClick={() => onChangeSection(child.key)}
                aria-label={child.label}
                style={{ paddingLeft: 20 }}
              >
                <span>{child.icon}</span>
                <b>{child.label}</b>
              </button>
            ))}
          </div>
        </div>
      )
    }

    // ── Leaf item ──
    const btn = (
      <button
        key={item.key}
        className={activeSection === item.key ? 'active' : ''}
        onClick={() => onChangeSection(item.key)}
        aria-label={item.label}
      >
        <span>{item.icon}</span>
        {!collapsed && <b>{item.label}</b>}
      </button>
    )

    if (collapsed) {
      return (
        <Tooltip title={item.label} placement="right" key={item.key}>
          {btn}
        </Tooltip>
      )
    }
    return btn
  }

  return (
    <div className="admin-nav">
      {ADMIN_MENU.map((item) => renderItem(item))}
    </div>
  )
}

export default AdminNavigation
