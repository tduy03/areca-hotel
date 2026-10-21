import { FC, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Alert, Button, Card, Checkbox, Form, Input, Modal } from 'antd'
import {
  ArrowRightOutlined,
  CrownOutlined,
  HomeOutlined,
  LockOutlined,
  QuestionCircleOutlined,
  SafetyCertificateOutlined,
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
  const [rememberMe, setRememberMe] = useState(true)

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

  const handleForgotPassword = (e: React.MouseEvent) => {
    e.preventDefault()
    Modal.info({
      title: 'Khôi phục tài khoản quản trị',
      icon: <QuestionCircleOutlined style={{ color: '#e8a700' }}/>,
      centered: true,
      okText: 'Đã hiểu',
      okButtonProps: {
        style: {
          backgroundColor: '#1e4752',
          borderColor: '#1e4752',
          borderRadius: 8
        }
      },
      content: (
        <div style={{ marginTop: 12, lineHeight: 1.7 }}>
          <p>Vì lý do bảo mật hệ thống nội bộ, mật khẩu quản trị chỉ có thể được cấp lại bởi Ban Quản Trị Hệ Thống (IT Helpdesk).</p>
          <div style={{ background: '#f8f5ef', padding: '12px 16px', borderRadius: 8, marginTop: 8 }}>
            <p style={{ margin: 0, fontWeight: 600, color: '#1e4752' }}>📞 Hotline IT Nội bộ: <strong>028 3822 0000</strong> (Ext: 108)</p>
            <p style={{ margin: '4px 0 0', color: '#696969' }}>✉️ Email: <strong>it.support@arecaresort.vn</strong></p>
          </div>
        </div>
      )
    })
  }

  return (
    <div className="login-wrapper">
      {/* CỘT TRÁI: BANNER THƯƠNG HIỆU & GIỚI THIỆU RESORT */}
      <section className="login-hero">
        <div className="login-hero__overlay"/>
        <div className="login-hero__ambient-glow"/>

        <div className="login-hero__header">
          <div className="login-brand">
            <div className="login-brand__icon">
              <CrownOutlined/>
            </div>
            <div className="login-brand__text">
              <span className="login-brand__name">Areca</span>
              <span className="login-brand__sub">Resort & Spa</span>
            </div>
          </div>

          <div className="login-badge">
            <span className="login-badge__dot"/>
            <span>CỔNG QUẢN TRỊ NỘI BỘ</span>
          </div>
        </div>

        <div className="login-hero__body">
          <span className="login-hero__eyebrow">HỆ THỐNG VẬN HÀNH 5 SAO</span>
          <h1 className="login-hero__title">
            Kiến Tạo Trải Nghiệm <br/>
            <span className="text-gold-shimmer">Nghỉ Dưỡng Hoàn Mỹ</span>
          </h1>
          <p className="login-hero__desc">
            Nền tảng quản trị thông minh toàn diện — Giám sát đặt phòng, vận hành buồng phòng, tiện ích ẩm thực & spa theo thời gian thực tại Areca Resort Ninh Bình.
          </p>

          <div className="login-features">
            <div className="login-feature-item">
              <div className="login-feature-icon">🏨</div>
              <div className="login-feature-info">
                <strong>150+ Phòng & Biệt Thự</strong>
                <span>Kiểm soát trạng thái buồng phòng, check-in và check-out tức thì</span>
              </div>
            </div>

            <div className="login-feature-item">
              <div className="login-feature-icon">📊</div>
              <div className="login-feature-info">
                <strong>Phân Tích Doanh Thu Tự Động</strong>
                <span>Thống kê công suất phòng, dịch vụ & báo cáo tài chính trực quan</span>
              </div>
            </div>

            <div className="login-feature-item">
              <div className="login-feature-icon">🛡️</div>
              <div className="login-feature-info">
                <strong>Bảo Mật Cấp Doanh Nghiệp</strong>
                <span>Phân quyền chi tiết, mã hóa SSL 256-bit chuẩn quốc tế</span>
              </div>
            </div>
          </div>
        </div>

        <div className="login-hero__footer">
          <div className="login-status-pill">
            <span className="status-indicator-live"/>
            <span>Hệ thống hoạt động ổn định • v2.6 Enterprise</span>
          </div>
          <small className="login-hero__copyright">
            © 2026 Areca Resort & Spa Ninh Bình. Bản quyền thuộc về ban quản trị.
          </small>
        </div>
      </section>

      {/* CỘT PHẢI: FORM ĐĂNG NHẬP */}
      <main className="login-panel">
        <div className="login-panel__topbar">
          <a href="/" className="login-back-link">
            <HomeOutlined/>
            <span>Quay lại trang chủ khách sạn</span>
          </a>
        </div>

        <div className="login-card-container">
          <Card variant="borderless" className="login-card">
            {/* Header Form */}
            <div className="login-card__header">
              <div className="login-card__emblem">
                <CrownOutlined/>
              </div>
              <span className="login-card__eyebrow">CHÀO MỪNG TRỞ LẠI</span>
              <h2 className="login-card__title">Đăng Nhập Quản Trị</h2>
              <p className="login-card__subtitle">
                Vui lòng nhập thông tin xác thực để truy cập bảng điều khiển vận hành Areca Resort.
              </p>
            </div>

            {/* Thông báo lỗi nếu có */}
            {loginError && (
              <Alert
                message="Đăng nhập không thành công"
                description={loginError}
                type="error"
                showIcon
                closable
                onClose={() => dispatch({ type: LAYOUT_LOGIN_ERROR, value: '' })}
                className="login-error-alert"
              />
            )}

            {/* Form Ant Design */}
            <Form
              form={form}
              layout="vertical"
              onFinish={handleSubmit}
              autoComplete="off"
              className="login-form-inner"
            >
              <Form.Item
                label={<span className="login-form-label">Tên đăng nhập / Email</span>}
                name="userName"
                rules={[
                  { required: true, message: 'Vui lòng nhập tên đăng nhập' },
                  { min: 3, message: 'Tên đăng nhập tối thiểu 3 ký tự' }
                ]}
              >
                <Input
                  prefix={<UserOutlined className="login-input-icon"/>}
                  placeholder="Nhập tài khoản quản trị..."
                  size="large"
                  className="login-custom-input"
                />
              </Form.Item>

              <Form.Item
                label={<span className="login-form-label">Mật khẩu</span>}
                name="password"
                rules={[
                  { required: true, message: 'Vui lòng nhập mật khẩu' }
                ]}
              >
                <Input.Password
                  prefix={<LockOutlined className="login-input-icon"/>}
                  placeholder="Nhập mật khẩu..."
                  size="large"
                  autoComplete="current-password"
                  className="login-custom-input"
                />
              </Form.Item>

              <div className="login-form-options">
                <Checkbox
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="login-checkbox"
                >
                  Ghi nhớ đăng nhập
                </Checkbox>
                <a
                  href="#forgot"
                  onClick={handleForgotPassword}
                  className="login-forgot-link"
                >
                  Quên mật khẩu?
                </a>
              </div>

              <Form.Item className="login-submit-item">
                <Button
                  block
                  type="primary"
                  htmlType="submit"
                  size="large"
                  loading={loading}
                  className="login-submit-btn"
                >
                  <span>Đăng Nhập Hệ Thống</span>
                  <ArrowRightOutlined className="login-btn-arrow"/>
                </Button>
              </Form.Item>
            </Form>

            {/* Thông tin hỗ trợ & bảo mật */}
            <div className="login-card__footer">
              <div className="login-security-tag">
                <SafetyCertificateOutlined style={{ color: '#1e4752' }}/>
                <span>Bảo mật SSL 256-Bit • Tiêu chuẩn quản trị nội bộ</span>
              </div>
              <p className="login-card__support-hint">
                Cần cấp tài khoản mới? Liên hệ <a href="mailto:it.support@arecaresort.vn">IT Administrator</a>
              </p>
            </div>
          </Card>
        </div>
      </main>
    </div>
  )
}

export default Login
