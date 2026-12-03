import { FC, useEffect, useState } from 'react'
import {
  ArrowLeftOutlined,
  SaveOutlined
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
  Space,
  Spin,
  Tag
} from 'antd'
import { notify } from 'src/utils/notify.util'
import { ENotify } from 'src/constants/enum'

import {
  USER_STATUS_OPTIONS
} from '../constants/user.constants'
import { useRoleOptions } from '../hooks/useRoleOptions'
import { useDepartmentOptions } from '../hooks/useDepartmentOptions'
import { useUserCrud } from '../hooks/useUserCrud'
import { IUser, IUserUpdateRequest } from '../types/user.types'
import { audit } from '../../../utils/audit'

interface UserEditPageProps {
  userId: number
  onBack: () => void
  canChangeStatus?: boolean
}

const UserEditPage: FC<UserEditPageProps> = ({ userId, onBack, canChangeStatus = true }) => {
  const [form] = Form.useForm()
  const { getUser, updateUser, loading, detailLoading } = useUserCrud()
  const { options: roleOptions } = useRoleOptions()
  const { options: departmentOptions, loading: departmentLoading } = useDepartmentOptions()
  const [user, setUser] = useState<IUser | null>(null)

  useEffect(() => {
    const fetchUserDetail = async () => {
      try {
        const response = await getUser(userId)
        if (response && response.status === 200 && response.data) {
          const userData = response.data
          setUser(userData)
          form.setFieldsValue({
            userName: userData.userName,
            fullName: userData.fullName,
            email: userData.email,
            phone: userData.phone,
            status: userData.status,
            roleCode: userData.roles?.[0]?.code || undefined,
            departmentId: userData.departmentId ?? undefined
          })
        } else {
          notify({ type: ENotify.ERROR, message: 'Không tìm thấy thông tin người dùng' })
          onBack()
        }
      } catch (error) {
        notify({ type: ENotify.ERROR, message: 'Lỗi khi tải thông tin người dùng' })
        onBack()
      }
    }

    if (userId) {
      fetchUserDetail()
    }
  }, [userId])

  const handleSubmit = async (values: IUserUpdateRequest) => {
    try {
      const roleCode = values.roleCode || ''
      const payload: IUserUpdateRequest = {
        userName: values.userName?.trim(),
        email: values.email?.trim(),
        fullName: values.fullName?.trim(),
        phone: values.phone?.trim(),
        status: values.status,
        roleCodes: roleCode ? [roleCode] : [],
        roleCode
      }

      if (values.departmentId !== undefined && values.departmentId !== null) {
        payload.departmentId = values.departmentId
      } else if (user?.departmentId != null) {
        payload.clearDepartment = true
      }

      if (values.password && values.password.trim()) {
        payload.password = values.password.trim()
      }

      const response = await updateUser(userId, payload)
      if (response && (response.status === 200 || response.status === 201)) {
        notify({ type: ENotify.SUCCESS, message: response.message || 'Cập nhật người dùng thành công' })
        audit('Người dùng', 'Cập nhật tài khoản', values.fullName || values.userName || String(userId))
        onBack()
      } else {
        notify({ type: ENotify.ERROR, message: response?.message || 'Cập nhật thất bại' })
      }
    } catch (error: any) {
      notify({
        type: ENotify.ERROR,
        message:
        error?.response?.data?.message || 'Cập nhật người dùng thất bại'
      })
    }
  }

  if (detailLoading) {
    return (
      <Card style={{ textAlign: 'center', padding: '60px 0' }}>
        <Spin size="large"><div style={{ padding: '20px 0', color: '#999' }}>Đang tải dữ liệu người dùng...</div></Spin>
      </Card>
    )
  }

  return (
    <div style={{ maxWidth: 900, margin: '0 auto' }}>
      <div style={{ marginBottom: 16 }}>
        <Button
          icon={<ArrowLeftOutlined/>}
          onClick={onBack}
          style={{ marginBottom: 12 }}
        >
          Quay lại danh sách
        </Button>
        <div className="page-heading" style={{ marginBottom: 0 }}>
          <div>
            <h1>Chỉnh sửa người dùng: {user?.fullName || user?.userName}</h1>
            <p>
              Cập nhật thông tin tài khoản, vai trò và trạng thái hoạt động.
            </p>
          </div>
          {user && (
            <div>
              {user.status === 1
                ? (
                  <Tag color="green" style={{ fontSize: 13, padding: '4px 10px' }}>
                    Đang hoạt động
                  </Tag>
                  )
                : (
                  <Tag color="red" style={{ fontSize: 13, padding: '4px 10px' }}>
                    Đang bị khóa
                  </Tag>
                  )}
            </div>
          )}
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
        >
          <Row gutter={24}>
            <Col xs={24} md={12}>
              <Form.Item
                label="Tên đăng nhập (Username)"
                name="userName"
                rules={[
                  { required: true, message: 'Username là bắt buộc' },
                  { min: 3, message: 'Username phải có ít nhất 3 ký tự' }
                ]}
              >
                <Input placeholder="Nhập username"/>
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item
                label="Mật khẩu mới (Để trống nếu không đổi)"
                name="password"
                rules={[
                  {
                    validator: (_, value) => {
                      if (value && value.length < 6) {
                        return Promise.reject(
                          new Error('Mật khẩu mới phải từ 6 ký tự trở lên')
                        )
                      }
                      return Promise.resolve()
                    }
                  }
                ]}
              >
                <Input.Password placeholder="Nhập mật khẩu mới nếu muốn đổi"/>
              </Form.Item>
            </Col>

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
                label="Email"
                name="email"
                rules={[
                  { required: true, message: 'Email là bắt buộc' },
                  { type: 'email', message: 'Email không đúng định dạng' }
                ]}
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
                extra="Chọn phòng ban trực thuộc"
              >
                <Select
                  allowClear
                  placeholder="Chưa phân ban"
                  loading={departmentLoading}
                  options={departmentOptions}
                  showSearch
                  optionFilterProp="label"
                />
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item
                label="Trạng thái tài khoản"
                name="status"
                rules={[
                  { required: true, message: 'Vui lòng chọn trạng thái' }
                ]}
              >
                <Select
                  placeholder="Chọn trạng thái"
                  options={USER_STATUS_OPTIONS}
                  disabled={!canChangeStatus}
                />
              </Form.Item>
            </Col>
          </Row>

          <Divider style={{ margin: '16px 0 24px' }}/>

          <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
            <Space size="middle">
              <Button onClick={onBack} disabled={loading}>
                Hủy bỏ
              </Button>
              <Button
                type="primary"
                htmlType="submit"
                loading={loading}
                icon={<SaveOutlined/>}
              >
                Lưu thay đổi
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Card>
    </div>
  )
}

export default UserEditPage
