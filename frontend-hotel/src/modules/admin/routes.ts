import { IRouterOption } from 'src/interfaces'
import Admin from '.'

export const AdminRoutes: IRouterOption[] = [
  { path: '/admin/settings/general', component: Admin, exact: true, isRequired: true },
  { path: '/admin/settings/contact', component: Admin, exact: true, isRequired: true },
  { path: '/admin/settings/home', component: Admin, exact: true, isRequired: true },
  { path: '/admin/settings/about', component: Admin, exact: true, isRequired: true },
  { path: '/admin/settings/services', component: Admin, exact: true, isRequired: true },
  { path: '/admin/settings/news', component: Admin, exact: true, isRequired: true },
  { path: '/admin/settings/faq', component: Admin, exact: true, isRequired: true },
  { path: '/admin/settings/media', component: Admin, exact: true, isRequired: true },
  { path: '/admin', component: Admin, exact: true, isRequired: true },
  { path: '/admin/user', component: Admin, exact: true, isRequired: true },
  { path: '/admin/departments', component: Admin, exact: true, isRequired: true },
  { path: '/admin/permission', component: Admin, exact: true, isRequired: true },
  { path: '/admin/logs', component: Admin, exact: true, isRequired: true },
  { path: '/admin/room-types', component: Admin, exact: true, isRequired: true },
  { path: '/admin/rooms', component: Admin, exact: true, isRequired: true },
  { path: '/admin/room-prices', component: Admin, exact: true, isRequired: true },
  { path: '/admin/room-calendar', component: Admin, exact: true, isRequired: true },
  { path: '/admin/bookings', component: Admin, exact: true, isRequired: true },
  { path: '/admin/operations', component: Admin, exact: true, isRequired: true },
  { path: '/admin/customers', component: Admin, exact: true, isRequired: true }

]
