import { FC, useState, useEffect } from 'react'
import { Modal, Form, Select, InputNumber, Input, Space, Alert, Button } from 'antd'
import { DollarOutlined, SaveOutlined } from '@ant-design/icons'
import { notify } from 'src/utils/notify.util'
import { ENotify } from 'src/constants/enum'
import { PaymentApi } from '../api/payment.api'
import {
  EPaymentMethod,
  EPaymentType,
  EPaymentStatus,
  PAYMENT_METHOD_LABELS,
  PAYMENT_TYPE_LABELS,
  IPaymentCreateRequest
} from '../types/payment.types'
import { IBookingItem } from '../types/booking.types'

interface PaymentModalProps {
  open: boolean
  booking: IBookingItem | null
  onClose: () => void
  onSuccess: () => void
}

const PaymentModal: FC<PaymentModalProps> = ({ open, booking, onClose, onSuccess }) => {
  const [loading, setLoading] = useState(false)
  const [form] = Form.useForm()
  const [paymentType, setPaymentType] = useState<EPaymentType>(EPaymentType.REMAINING)

  useEffect(() => {
    if (open && booking) {
      const paid = booking.paidAmount ??
        (booking.payments?.filter(p => p.status === EPaymentStatus.SUCCESS)
          .reduce((sum, p) => sum + p.amount, 0) || 0)
      const remaining = (booking.payableAmount || 0) - paid

      // Default type based on remaining amount
      const defaultType = paid === 0 ? EPaymentType.DEPOSIT : EPaymentType.REMAINING
      setPaymentType(defaultType)

      form.setFieldsValue({
        type: defaultType,
        amount: remaining > 0 ? remaining : (booking.payableAmount || 0),
        method: EPaymentMethod.CASH,
        note: ''
      })
    }
  }, [open, booking, form])

  const handleSubmit = async () => {
    if (!booking) return

    try {
      const fields = await form.validateFields()
      setLoading(true)

      const payload: IPaymentCreateRequest = {
        bookingId: booking.id,
        type: fields.type,
        method: fields.method,
        amount: fields.amount,
        note: fields.note || undefined
      }

      const res = await PaymentApi.create(payload)

      if (res.data?.status === 200 || res.data?.status === 201) {
        notify({
          type: ENotify.SUCCESS,
          message: `Đã xác nhận thanh toán ${formatVND(fields.amount)}`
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
        message: err?.response?.data?.message || 'Không thể xác nhận thanh toán'
      })
    } finally {
      setLoading(false)
    }
  }

  const formatVND = (val?: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(val || 0)
  }

  const paidAmount = booking?.paidAmount ??
    (booking?.payments?.filter(p => p.status === EPaymentStatus.SUCCESS)
      .reduce((sum, p) => sum + p.amount, 0) || 0)
  const remainingAmount = (booking?.payableAmount || 0) - paidAmount

  if (!booking) return null

  return (
    <Modal
      open={open}
      title={
        <Space>
          <DollarOutlined style={{ color: '#52c41a' }}/>
          <span>Xác nhận thanh toán: {booking.bookingCode}</span>
        </Space>
      }
      onCancel={onClose}
      onOk={handleSubmit}
      okText="Xác nhận thanh toán"
      confirmLoading={loading}
      okButtonProps={{ style: { backgroundColor: '#52c41a', borderColor: '#52c41a' } }}
      width={520}
      destroyOnClose
    >
      <Form form={form} layout="vertical">
        <Alert
          type="info"
          showIcon
          message={`Tổng cần thu: ${formatVND(booking.payableAmount)}`}
          description={
            <div>
              <div>Đã thanh toán: <strong style={{ color: '#389e0d' }}>{formatVND(paidAmount)}</strong></div>
              <div>Còn lại: <strong style={{ color: '#d46b08', fontSize: 14 }}>{formatVND(Math.max(0, remainingAmount))}</strong></div>
            </div>
          }
          style={{ marginBottom: 16 }}
        />

        <Form.Item name="type" label="Loại thanh toán" rules={[{ required: true }]}>
          <Select
            value={paymentType}
            onChange={(val) => {
              setPaymentType(val as EPaymentType)
              form.setFieldValue('type', val)
              // Auto-set amount based on type
              if (val === EPaymentType.REMAINING) {
                form.setFieldValue('amount', Math.max(0, remainingAmount))
              } else if (val === EPaymentType.DEPOSIT) {
                form.setFieldValue('amount', booking.payableAmount)
              }
            }}
            options={[
              { label: `Đặt cọc (${PAYMENT_TYPE_LABELS[EPaymentType.DEPOSIT]})`, value: EPaymentType.DEPOSIT },
              { label: `Thanh toán phần còn lại (${PAYMENT_TYPE_LABELS[EPaymentType.REMAINING]})`, value: EPaymentType.REMAINING }
            ]}
            style={{ width: '100%' }}
          />
        </Form.Item>

        <Form.Item name="method" label="Phương thức thực tế" rules={[{ required: true }]}>
          <Select
            options={Object.entries(PAYMENT_METHOD_LABELS).map(([value, label]) => ({
              label,
              value
            }))}
            placeholder="Chọn phương thức thanh toán"
            style={{ width: '100%' }}
          />
        </Form.Item>

        <Form.Item name="amount" label="Số tiền" rules={[{ required: true, message: 'Nhập số tiền' }]}>
          <InputNumber
            min={1000 as number}
            step={10000}
            formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
            parser={(value) => Number(value?.replace(/\$\s?|(,*)/g, '') || 0)}
            style={{ width: '100%' }}
            placeholder="Nhập số tiền thực thu"
          />
        </Form.Item>

        <Form.Item name="note" label="Ghi chú">
          <Input.TextArea rows={2} placeholder="Ghi chú thêm (nếu có)" maxLength={500}/>
        </Form.Item>

        <div style={{ marginTop: 12, textAlign: 'right' }}>
          <Button type="primary" htmlType="submit" icon={<SaveOutlined/>} loading={loading}>
            Xác nhận & Lưu
          </Button>
        </div>
      </Form>
    </Modal>
  )
}

export default PaymentModal
