import { IRouterOption } from 'src/interfaces'
import { NotFound } from 'src/modules/core/components/404'
import { CoreRoutes } from 'src/modules/core/routes'
import { AdminRoutes } from 'src/modules/admin/routes'
import { AuthRoutes } from 'src/modules/auth/routes'

export const routes: IRouterOption[] = [
  ...AuthRoutes,
  ...CoreRoutes,
  ...AdminRoutes,
  // last route handle 404 error
  {
    path: '*',
    component: NotFound
  }
]
