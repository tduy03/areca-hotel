import { FC } from 'react'
import { Route, Switch, Redirect } from 'react-router-dom'
import { routes } from 'src/router'
import { LayoutContainer } from '../layout-container'
import { AuthenticationUtil } from 'src/utils/authentication.util'

export const RouterView: FC = () => {
  return (
    <LayoutContainer>
      <Switch>
        {/* Redirect root "/" thẳng vào đăng nhập quản trị */}
        <Redirect exact from="/" to="/admin/login"/>
        {routes.map(item => (
          <Route
            key={item.path}
            path={item.path}
            exact={item.exact}
            render={props => (
              item.isRequired && !AuthenticationUtil.getToken()
                ? <Redirect to="/admin/login"/>
                : <item.component {...props}/>
            )}
          />
        ))}
      </Switch>
    </LayoutContainer>
  )
}
