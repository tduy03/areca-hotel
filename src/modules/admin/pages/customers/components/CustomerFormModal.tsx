import { FC, useEffect, useState } from 'react'
import { Modal, Form, Input, DatePicker, Select, Space, Button } from 'antd'
import { UserOutlined, MailOutlined, PhoneOutlined, IdcardOutlined, SaveOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'
import { notify } from 'src/utils/notify.util'
import { ENotify } from 'src/constants/enum'
import { CustomerApi } from '../api/customer.api'
import { ICustomer, ICustomerCreateRequest, ICustomerUpdateRequest } from '../types/customer.types'

interface CustomerFormModalProps {
  open: boolean
  customer: ICustomer | null
  onClose: () => void
  onSuccess: () => void
}

const CustomerFormModal: FC<CustomerFormModalProps> = ({ open, customer, onClose, onSuccess }) => {
  const [form] = Form.useForm()
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (open) {
      if (customer) {
        form.setFieldsValue({
          ...customer,
          dateOfBirth: customer.dateOfBirth ? dayjs(customer.dateOfBirth) : null
        })
      } else {
        form.resetFields()
      }
    }
  }, [open, customer, form])

  const handleSubmit = async (values: any) => {
    try {
      setLoading(true)
      const basePayload = {
        fullName: values.fullName?.trim(),
        email: values.email?.trim() || undefined,
        phone: values.phone?.trim() || undefined,
        address: values.address?.trim() || undefined,
        idCard: values.idCard?.trim() || undefined,
        dateOfBirth: values.dateOfBirth ? values.dateOfBirth.format('YYYY-MM-DD') : undefined,
        gender: values.gender || undefined,
        note: values.note?.trim() || undefined
      }

      let res
      if (customer) {
        const updatePayload: ICustomerUpdateRequest = basePayload
        res = await CustomerApi.update(customer.id, updatePayload)
      } else {
        const createPayload: ICustomerCreateRequest = basePayload
        res = await CustomerApi.create(createPayload)
      }

      if (res.data?.status === 200 || res.data?.status === 201) {
        notify({
          type: ENotify.SUCCESS,
          message: customer ? 'Cập nhật khách hàng thành công' : 'Tạo khách hàng thành công'
        })
        form.resetFields()
        onSuccess()
        onClose()
      } else {
        notify({ type: ENotify.ERROR, message: res.data?.message || 'Có lỗi xảy ra' })
      }
    } catch (err: any) {
      notify({
        type: ENotify.ERROR,
        message: err?.response?.data?.message || (customer ? 'Không thể cập nhật khách hàng' : 'Không thể tạo khách hàng')
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal
      open={open}
      title={
        <Space>
          <UserOutlined style={{ color: '#1677ff' }}/>
          <span>{customer ? 'Chỉnh sửa khách hàng' : 'Tạo khách hàng mới'}</span>
        </Space>
      }
      width={600}
      style={{ top: 20 }}
      confirmLoading={loading}
      okText="Lưu"
      cancelText="Hủy"
      onOk={() => form.submit()}
      onCancel={onClose}
      destroyOnClose
    >
      <Form
        form={form}
        layout="vertical"
        onFinish={handleSubmit}
        initialValues={{
          gender: 'MALE'
        }}
      >
        <Form.Item
          name="fullName"
          label="Họ tên"
          rules={[{ required: true, message: 'Vui lòng nhập họ tên' }]}
        >
          <Input placeholder="Nguyễn Văn A" maxLength={150} prefix={<UserOutlined/>}/>
        </Form.Item>

        <Form.Item
          name="gender"
          label="Giới tính"
          rules={[{ required: true, message: 'Vui lòng chọn giới tính' }]}
        >
          <Select placeholder="Chọn giới tính" style={{ width: '100%' }}>
            <Select.Option value="MALE">Nam</Select.Option>
            <Select.Option value="FEMALE">Nữ</Select.Option>
            <Select.Option value="OTHER">Khác</Select.Option>
          </Select>
        </Form.Item>

        <Form.Item
          name="dateOfBirth"
          label="Ngày sinh"
        >
          <DatePicker
            style={{ width: '100%' }}
            placeholder="Chọn ngày sinh"
            format="DD/MM/YYYY"
            showNow={false}
            maxDate={dayjs()}
          />
        </Form.Item>

        <Form.Item
          name="idCard"
          label="CCCD/CMND"
        >
          <Input placeholder="123456789012" maxLength={20} prefix={<IdcardOutlined/>}/>
        </Form.Item>

        <Form.Item
          name="phone"
          label="Số điện thoại"
        >
          <Input placeholder="0912345678" maxLength={20} prefix={<PhoneOutlined/>}/>
        </Form.Item>

        <Form.Item
          name="email"
          label="Email"
        >
          <Input placeholder="khach@example.com" maxLength={150} prefix={<MailOutlined/>}/>
        </Form.Item>

        <Form.Item
          name="address"
          label="Địa chỉ"
        >
          <Input.TextArea rows={2} placeholder="Hà Nội / TP.HCM..." maxLength={250}/>
        </Form.Item>

        <Form.Item
          name="note"
          label="Ghi chú"
        >
          <Input.TextArea rows={3} placeholder="Ghi chú thêm về khách hàng..." maxLength={500}/>
        </Form.Item>

        <div style={{ textAlign: 'right', marginTop: 8 }}>
          <Button type="primary" htmlType="submit" icon={<SaveOutlined/>} loading={loading}>
            {customer ? 'Cập nhật' : 'Tạo khách hàng'}
          </Button>
        </div>
      </Form>
    </Modal>
  )
}

export default CustomerFormModal
