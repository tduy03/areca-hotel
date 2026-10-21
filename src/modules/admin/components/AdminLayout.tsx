import { FC, ReactNode } from 'react'

interface AdminLayoutProps {
  children: ReactNode
  collapsed?: boolean
}

const AdminLayout: FC<AdminLayoutProps> = ({ children, collapsed = false }) => {
  return (
    <div className={`admin-page ${collapsed ? 'is-collapsed' : ''}`}>
      {children}
    </div>
  )
}

export default AdminLayout
