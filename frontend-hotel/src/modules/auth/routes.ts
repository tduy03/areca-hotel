import { IRouterOption } from 'src/interfaces'
import Login from './login'

export const AuthRoutes: IRouterOption[] = [
  {
    path: '/admin/login',
    exact: true,
    component: Login,
    isRequired: false
  }
]
