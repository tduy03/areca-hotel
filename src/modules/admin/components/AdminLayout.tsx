import { FC, ReactNode } from 'react'

interface AdminLayoutProps {
  children: ReactNode
}

const AdminLayout: FC<AdminLayoutProps> = ({ children }) => {
  return (
    <div className="admin-page">
      {children}
    </div>
  )
}

export default AdminLayout
