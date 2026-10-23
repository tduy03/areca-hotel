import { FC } from 'react'
import {
  Button,
  Form,
  Input,
  Select,
  Space
} from 'antd'

import {
  USER_ROLE_OPTIONS,
  USER_STATUS_OPTIONS
} from '../constants/user.constants'
import { useDepartmentOptions } from '../hooks/useDepartmentOptions'

import { ICreateUserRequest } from '../types/user.types'

interface UserFormProps {
  loading?: boolean
  onSubmit: (
    values: ICreateUserRequest
  ) => void
  onCancel: () => void
}

const UserForm: FC<UserFormProps> = ({
  loading = false,
  onSubmit,
  onCancel
}) => {
  const [form] = Form.useForm()
  const { options: departmentOptions, loading: departmentLoading } = useDepartmentOptions(true)

  return (
    <Form
      form={form}
      layout="vertical"
      onFinish={onSubmit}
      autoComplete="off"
    >
      <Form.Item
        label="Username"
        name="userName"
        rules={[
          {
            required: true,
            message: 'Username là bắt buộc'
          },
          {
            min: 3,
            message:
              'Username phải có ít nhất 3 ký tự'
          }
        ]}
      >
        <Input placeholder="Nhập username"/>
      </Form.Item>

      <Form.Item
        label="Mật khẩu"
        name="password"
        rules={[
          {
            required: true,
            message: 'Mật khẩu là bắt buộc'
          },
          {
            min: 6,
            message:
              'Mật khẩu phải có ít nhất 6 ký tự'
          }
        ]}
      >
        <Input.Password
          placeholder="Nhập mật khẩu"
        />
      </Form.Item>

      <Form.Item
        label="Email"
        name="email"
        rules={[
          {
            required: true,
            message: 'Email là bắt buộc'
          },
          {
            type: 'email',
            message: 'Email không hợp lệ'
          }
        ]}
      >
        <Input placeholder="Nhập email"/>
      </Form.Item>

      <Form.Item
        label="Họ và tên"
        name="fullName"
        rules={[
          {
            required: true,
            message: 'Họ và tên là bắt buộc'
          }
        ]}
      >
        <Input placeholder="Nhập họ và tên"/>
      </Form.Item>

      <Form.Item
        label="Số điện thoại"
        name="phone"
        rules={[
          {
            required: true,
            message:
              'Số điện thoại là bắt buộc'
          },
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

      <Form.Item
        label="Trạng thái"
        name="status"
        initialValue={1}
        rules={[
          {
            required: true,
            message: 'Vui lòng chọn trạng thái'
          }
        ]}
      >
        <Select
          options={USER_STATUS_OPTIONS}
        />
      </Form.Item>

      <Form.Item
        label="Phòng ban"
        name="departmentId"
      >
        <Select
          allowClear
          placeholder="Chọn phòng ban (tùy chọn)"
          loading={departmentLoading}
          options={departmentOptions}
          showSearch
          optionFilterProp="label"
        />
      </Form.Item>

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
        <Select
          placeholder="Chọn vai trò"
          options={USER_ROLE_OPTIONS}
        />
      </Form.Item>

      <Form.Item>
        <Space>
          <Button onClick={onCancel}>
            Hủy
          </Button>

          <Button
            type="primary"
            htmlType="submit"
            loading={loading}
          >
            Tạo người dùng
          </Button>
        </Space>
      </Form.Item>
    </Form>
  )
}

export default UserForm
