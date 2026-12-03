import { FC } from 'react'
import {
  ArrowLeftOutlined,
  UserAddOutlined
} from '@ant-design/icons'
import {
  Button,
  Card,
  Col,
  Divider,
  Form,
  Input,
  Radio,
  Row,
  Select,
  Space
} from 'antd'
import { notify } from 'src/utils/notify.util'
import { ENotify } from 'src/constants/enum'
import { useHistory } from 'react-router-dom'

import {
  USER_STATUS_OPTIONS
} from '../constants/user.constants'
import { useRoleOptions } from '../hooks/useRoleOptions'
import { useDepartmentOptions } from '../hooks/useDepartmentOptions'
import { useUserCrud } from '../hooks/useUserCrud'
import { ICreateUserRequest } from '../types/user.types'
import { audit } from '../../../utils/audit'

interface UserCreatePageProps {
  onBack?: () => void
}

const UserCreatePage: FC<UserCreatePageProps> = ({ onBack }) => {
  const history = useHistory()
  const [form] = Form.useForm()
  const { createUser, loading } = useUserCrud()
  const { options: roleOptions } = useRoleOptions()
  const { options: departmentOptions, loading: departmentLoading } = useDepartmentOptions(true)

  const handleGoBack = () => {
    if (onBack) {
      onBack()
    } else {
      history.push('/admin')
    }
  }

  // Nhân sự đăng nhập bằng Email; userName sinh tự động từ email (backend yêu cầu 3-50 ký tự, duy nhất)
  const deriveUserName = (email: string) => {
    if (email.length <= 50) {
      return email
    }
    const local = email.split('@')[0] || 'user'
    return (local.length >= 3 ? local : `${local}user`).slice(0, 50)
  }

  const handleSubmit = async (values: ICreateUserRequest) => {
    try {
      const roleCode = values.roleCode || ''
      const email = values.email.trim()
      const payload: ICreateUserRequest = {
        userName: deriveUserName(email),
        password: values.password.trim(),
        email,
        fullName: values.fullName.trim(),
        phone: values.phone.trim(),
        status: values.status,
        roleCodes: roleCode ? [roleCode] : [],
        roleCode,
        departmentId: values.departmentId ?? null
      }

      const response = await createUser(payload)

      if (response && (response.status === 201 || response.status === 200)) {
        notify({ type: ENotify.SUCCESS, message: response.message || 'Tạo người dùng thành công' })
        audit('Người dùng', 'Tạo tài khoản', values.fullName || email)
        handleGoBack()
      } else {
        notify({ type: ENotify.ERROR, message: response?.message || 'Tạo người dùng thất bại' })
      }
    } catch (error: any) {
      notify({
        type: ENotify.ERROR,
        message:
        error?.response?.data?.message || 'Tạo người dùng thất bại'
      })
    }
  }

  return (
    <div style={{ maxWidth: 900, margin: '0 auto' }}>
      <div style={{ marginBottom: 16 }}>
        <Button
          icon={<ArrowLeftOutlined/>}
          onClick={handleGoBack}
          style={{ marginBottom: 12 }}
        >
          Quay lại danh sách
        </Button>
        <div className="page-heading" style={{ marginBottom: 0 }}>
          <div>
            <h1>Thêm người dùng mới</h1>
            <p>
              Tạo tài khoản người dùng mới và phân quyền truy cập hệ thống.
            </p>
          </div>
        </div>
      </div>

      <Card
        variant="borderless"
        style={{
          boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
          borderRadius: 8
        }}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          autoComplete="off"
          initialValues={{
            status: 1,
            roleCodes: ['USER']
          }}
        >
          <Row gutter={24}>
            <Col xs={24} md={12}>
              <Form.Item
                label="Họ và tên"
                name="fullName"
                rules={[
                  { required: true, message: 'Họ và tên là bắt buộc' }
                ]}
              >
                <Input placeholder="Nhập họ và tên đầy đủ"/>
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item
                label="Email (dùng để đăng nhập)"
                name="email"
                rules={[
                  { required: true, message: 'Email là bắt buộc' },
                  { type: 'email', message: 'Email không đúng định dạng' }
                ]}
                extra="Nhân sự đăng nhập hệ thống bằng email này và mật khẩu được cấp"
              >
                <Input placeholder="Nhập địa chỉ email"/>
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item
                label="Số điện thoại"
                name="phone"
                rules={[
                  { required: true, message: 'Số điện thoại là bắt buộc' },
                  {
                    validator: (_: unknown, value: string) => {
                      const digits = String(value || '').replace(/[^\d]/g, '')
                      const normalized = digits.replace(/^84/, '0')
                      if (/^0\d{9}$/.test(normalized)) {
                        return Promise.resolve()
                      }
                      return Promise.reject(new Error('Số điện thoại không đúng định dạng'))
                    }
                  }
                ]}
              >
                <Input placeholder="Nhập số điện thoại"/>
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item
                label="Mật khẩu cấp cho nhân sự"
                name="password"
                rules={[
                  { required: true, message: 'Mật khẩu là bắt buộc' },
                  { min: 6, message: 'Mật khẩu phải có ít nhất 6 ký tự' }
                ]}
              >
                <Input.Password placeholder="Nhập mật khẩu"/>
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item
                label="Vai trò"
                name="roleCode"
                rules={[
                  {
                    required: true,
                    message: 'Vui lòng chọn vai trò'
                  }
                ]}
              >
                <Radio.Group
                  options={roleOptions}
                  optionType="button"
                  buttonStyle="solid"
                />
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item
                label="Phòng ban"
                name="departmentId"
                extra="Chọn phòng ban trực thuộc (tùy chọn)"
              >
                <Select
                  allowClear
                  placeholder="Chọn phòng ban"
                  loading={departmentLoading}
                  options={departmentOptions}
                  showSearch
                  optionFilterProp="label"
                />
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item
                label="Trạng thái ban đầu"
                name="status"
                rules={[
                  { required: true, message: 'Vui lòng chọn trạng thái' }
                ]}
              >
                <Select
                  placeholder="Chọn trạng thái"
                  options={USER_STATUS_OPTIONS}
                />
              </Form.Item>
            </Col>
          </Row>

          <Divider style={{ margin: '16px 0 24px' }}/>

          <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
            <Space size="middle">
              <Button onClick={handleGoBack} disabled={loading}>
                Hủy bỏ
              </Button>
              <Button
                type="primary"
                htmlType="submit"
                loading={loading}
                icon={<UserAddOutlined/>}
              >
                Tạo người dùng
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Card>
    </div>
  )
}

export default UserCreatePage
