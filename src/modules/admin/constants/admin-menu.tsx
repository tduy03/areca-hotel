import {
  ApartmentOutlined,
  AppstoreOutlined,
  BankOutlined,
  BookOutlined,
  CalendarOutlined,
  FileTextOutlined,
  HomeOutlined,
  IdcardOutlined,
  SafetyCertificateOutlined,
  SettingOutlined, GlobalOutlined, ContactsOutlined, PictureOutlined, CoffeeOutlined, InfoCircleOutlined, QuestionCircleOutlined, SlidersOutlined,
  TagsOutlined,
  UserOutlined,
  TeamOutlined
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
      { key: 'gallery-settings', label: 'Thư viện file', icon: <PictureOutlined/> }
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
        label: 'Giá phòng',
        icon: <TagsOutlined/>
      },
      {
        key: 'room-calendar',
        label: 'Calendar phòng',
        icon: <CalendarOutlined/>
      },
      {
        key: 'bookings',
        label: 'Quản lý đặt phòng',
        icon: <BookOutlined/>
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
      // {
      //   key: 'staff',
      //   label: 'Phân nhân sự',
      //   icon: <IdcardOutlined/>
      // },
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
