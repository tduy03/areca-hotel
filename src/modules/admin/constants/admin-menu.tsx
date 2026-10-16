import {
  AppstoreOutlined,
  FileTextOutlined,
  SafetyCertificateOutlined,
  UserOutlined
} from '@ant-design/icons'
import type { AdminSection } from '../types'

export type { AdminSection }

export interface AdminMenuItem {
  key: AdminSection
  label: string
  icon: React.ReactNode
}

export const ADMIN_MENU: AdminMenuItem[] = [
  {
    key: 'overview',
    label: 'Tổng quan',
    icon: <AppstoreOutlined/>
  },
  {
    key: 'users',
    label: 'Quản lý người dùng',
    icon: <UserOutlined/>
  },
  {
    key: 'permissions',
    label: 'Phân quyền người dùng',
    icon: <SafetyCertificateOutlined/>
  },
  {
    key: 'logs',
    label: 'Nhật ký hệ thống',
    icon: <FileTextOutlined/>
  }
]
