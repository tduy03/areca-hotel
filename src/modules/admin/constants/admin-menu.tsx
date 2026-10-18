import {
  ApartmentOutlined,
  AppstoreOutlined,
  BankOutlined,
  CalendarOutlined,
  FileTextOutlined,
  HomeOutlined,
  SafetyCertificateOutlined,
  TagsOutlined,
  UserOutlined
} from '@ant-design/icons'
import type { AdminSection } from '../types'

export type { AdminSection }

export interface AdminMenuItem {
  key: AdminSection
  label: string
  icon: React.ReactNode
  /** Child items — renders this item as a collapsible parent in the sidebar */
  children?: AdminMenuItem[]
}

export const ADMIN_MENU: AdminMenuItem[] = [
  {
    key: 'overview',
    label: 'Tổng quan',
    icon: <AppstoreOutlined/>
  },
  {
    key: 'hotel-management',
    label: 'Quản lý khách sạn',
    icon: <BankOutlined/>,
    children: [
      {
        key: 'room-types',
        label: 'Loại phòng',
        icon: <ApartmentOutlined/>
      },
      {
        key: 'rooms',
        label: 'Phòng nghỉ',
        icon: <HomeOutlined/>
      },
      {
        key: 'room-prices',
        label: 'Giá phòng',
        icon: <TagsOutlined/>
      },
      {
        key: 'room-calendar',
        label: 'Calendar phòng',
        icon: <CalendarOutlined/>
      }
    ]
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
