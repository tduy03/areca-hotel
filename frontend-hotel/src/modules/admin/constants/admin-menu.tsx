import {
  ApartmentOutlined,
  AppstoreOutlined,
  BankOutlined,
  ContainerOutlined,
  BookOutlined,
  CalendarOutlined,
  FileTextOutlined,
  HomeOutlined,
  SafetyCertificateOutlined,
  SettingOutlined,
  GlobalOutlined,
  ContactsOutlined,
  PictureOutlined,
  CoffeeOutlined,
  InfoCircleOutlined,
  QuestionCircleOutlined,
  SlidersOutlined,
  TagsOutlined,
  UserOutlined,
  TeamOutlined,
  UsergroupAddOutlined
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
    key: 'system-settings',
    label: 'Cấu hình hiển thị',
    icon: <SettingOutlined/>,
    children: [
      { key: 'website-settings', label: 'Thông tin chung', icon: <GlobalOutlined/> },
      { key: 'home-settings', label: 'Trang chủ', icon: <SlidersOutlined/> },
      { key: 'contact-settings', label: 'Quản lý liên hệ', icon: <ContactsOutlined/> },
      { key: 'about-settings', label: 'Quản lý giới thiệu', icon: <InfoCircleOutlined/> },
      { key: 'service-settings', label: 'Quản lý dịch vụ', icon: <CoffeeOutlined/> },
      { key: 'news-settings', label: 'Quản lý tin tức', icon: <FileTextOutlined/> },
      { key: 'faq-settings', label: 'Chính sách & FAQ', icon: <QuestionCircleOutlined/> },
      { key: 'gallery-settings', label: 'Quản lý thư viện', icon: <PictureOutlined/> }
    ]
  },
  {
    key: 'hotel-management',
    label: 'Quản lý khách sạn',
    icon: <BankOutlined/>,
    children: [
      {
        key: 'room-types',
        label: 'Hạng phòng',
        icon: <ApartmentOutlined/>
      },
      {
        key: 'rooms',
        label: 'Phòng nghỉ',
        icon: <HomeOutlined/>
      },
      {
        key: 'room-prices',
        label: 'Quỹ phòng - Giá phòng',
        icon: <TagsOutlined/>
      },
      {
        key: 'room-calendar',
        label: 'Calendar phòng',
        icon: <CalendarOutlined/>
      },
      {
        key: 'customers',
        label: 'Quản lý khách hàng',
        icon: <UsergroupAddOutlined/>
      },
      {
        key: 'bookings',
        label: 'Quản lý đặt phòng',
        icon: <BookOutlined/>
      },
      {
        key: 'operations',
        label: 'Cấu hình & Kho',
        icon: <ContainerOutlined/>
      }
    ]
  },
  {
    key: 'users',
    label: 'Quản lý người dùng',
    icon: <UserOutlined/>,
    children: [
      {
        key: 'users',
        label: 'Danh sách người dùng',
        icon: <TeamOutlined/>
      },
      {
        key: 'departments',
        label: 'Quản lý phòng ban',
        icon: <ApartmentOutlined/>
      }
    ]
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
