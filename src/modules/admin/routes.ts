import { IRouterOption } from 'src/interfaces'
import Admin from '.'

export const AdminRoutes: IRouterOption[] = [
  { path: '/admin', component: Admin, exact: true, isRequired: true },
  { path: '/admin/user', component: Admin, exact: true, isRequired: true },
  { path: '/admin/permission', component: Admin, exact: true, isRequired: true },
  { path: '/admin/logs', component: Admin, exact: true, isRequired: true },
  { path: '/admin/room-types', component: Admin, exact: true, isRequired: true },
  { path: '/admin/rooms', component: Admin, exact: true, isRequired: true },
  { path: '/admin/room-prices', component: Admin, exact: true, isRequired: true },
  { path: '/admin/room-calendar', component: Admin, exact: true, isRequired: true }
]
