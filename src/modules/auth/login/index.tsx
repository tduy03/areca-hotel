import { FC } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Alert, Button, Card, Form, Input } from 'antd'
import {
  ArrowRightOutlined,
  LockOutlined,
  UserOutlined
} from '@ant-design/icons'
import { AUTH_LOGIN, LAYOUT_LOGIN_ERROR } from 'src/store/types'
import { getLayoutIsLoading, getLayoutLoginError } from 'src/store/selectors'
import './style.scss'

interface ILoginForm {
  userName: string
  password: string
}

const Login: FC = () => {
  const dispatch = useDispatch()
  const loading = useSelector(getLayoutIsLoading)
  const loginError = useSelector(getLayoutLoginError)
  const [form] = Form.useForm<ILoginForm>()

  const handleSubmit = (values: ILoginForm) => {
    dispatch({
      type: LAYOUT_LOGIN_ERROR,
      value: ''
    })
    dispatch({
      type: AUTH_LOGIN,
      payload: values
    })
  }

  return (
    <div className="login">
      <section className="login-hero">
        <div className="login-hero__content"/>

        <div className="login-hero__footer">
          <span>VDCD HOTEL</span>
          <small>Hệ thống quản trị khách sạn</small>
        </div>
      </section>

      <main className="login-panel">
        <Card bordered={false} className="login-form">
          <div className="login-form__logo">
            <span className="login-form__logo-mark">VH</span>
            <small>VDCD HOTEL</small>
          </div>

          <span className="login-form__eyebrow">Chào mừng trở lại</span>
          <h2>Đăng nhập quản trị</h2>

          <Form
            form={form}
            layout="vertical"
            onFinish={handleSubmit}
            autoComplete="off"
            style={{ width: '100%' }}
          >
            <Form.Item
              label="Tên đăng nhập"
              name="userName"
              rules={[{ required: true, message: 'Vui lòng nhập tên đăng nhập' }]}
            >
              <Input
                prefix={<UserOutlined style={{ color: '#9ca3af' }}/>}
                placeholder="Tên đăng nhập"
                size="large"
                style={{ borderRadius: 8 }}
              />
            </Form.Item>

            <Form.Item
              label="Mật khẩu"
              name="password"
              rules={[{ required: true, message: 'Vui lòng nhập mật khẩu' }]}
            >
              <Input.Password
                prefix={<LockOutlined style={{ color: '#9ca3af' }}/>}
                placeholder="Mật khẩu"
                size="large"
                style={{ borderRadius: 8 }}
              />
            </Form.Item>

            <Form.Item style={{ marginBottom: 0 }}>
              <Button
                block
                type="primary"
                htmlType="submit"
                size="large"
                loading={loading}
                className="login-form__login-btn"
              >
                Đăng nhập <ArrowRightOutlined/>
              </Button>
            </Form.Item>
          </Form>
        </Card>
      </main>
    </div>
  )
}

export default Login
