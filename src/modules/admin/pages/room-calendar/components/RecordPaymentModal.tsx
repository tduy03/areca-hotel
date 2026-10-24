import { FC, useEffect, useState } from 'react'
import { Alert, Form, Input, InputNumber, Modal, Select, Space } from 'antd'
import { PayCircleOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'
import { notify } from 'src/utils/notify.util'
import { ENotify } from 'src/constants/enum'
import { BookingApi } from '../api/booking.api'
import { IBooking, IPaymentRecordRequest } from '../types/calendar.types'

const METHOD_OPTIONS = [
  { label: 'Tiền mặt', value: 'CASH' },
  { label: 'Chuyển khoản', value: 'BANK_TRANSFER' },
  { label: 'POS / Thẻ', value: 'POS' },
  { label: 'PayOS / QR', value: 'PAYOS' }
]

const formatVND = (val?: number) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(val || 0)

interface RecordPaymentModalProps {
  open: boolean
  booking: IBooking | null
  onClose: () => void
  onSuccess: () => void
}

/**
 * Ghi nhận thanh toán tại quầy (quick-action "Thanh toán" trên calendar).
 * Tải thêm chi tiết booking để lấy payableAmount / paidAmount chính xác từ backend.
 */
const RecordPaymentModal: FC<RecordPaymentModalProps> = ({ open, booking, onClose, onSuccess }) => {
  const [form] = Form.useForm()
  const [loading, setLoading] = useState(false)
  const [detail, setDetail] = useState<{
    payableAmount: number
    paidAmount: number
    remaining: number
  } | null>(null)

  useEffect(() => {
    if (!open || !booking) {
      setDetail(null)
      return
    }
    let mounted = true
    BookingApi.getDetail(booking.id)
      .then((res) => {
        const d = res.data?.data
        if (!mounted || !d) return
        const payable = d.payableAmount ?? d.totalPrice ?? 0
        const paid = d.paidAmount ?? booking.paidAmount ?? 0
        const remaining = Math.max(0, payable - paid)
        setDetail({ payableAmount: payable, paidAmount: paid, remaining })
        form.setFieldsValue({
          amount: remaining > 0 ? remaining : undefined,
          method: 'CASH',
          note: ''
        })
      })
      .catch(() => {
        // Fallback: dùng totalPrice - paidAmount từ block calendar
        if (!mounted || !booking) return
        const payable = booking.totalPrice || 0
        const paid = booking.paidAmount || 0
        const remaining = Math.max(0, payable - paid)
        setDetail({ payableAmount: payable, paidAmount: paid, remaining })
        form.setFieldsValue({ amount: remaining > 0 ? remaining : undefined, method: 'CASH', note: '' })
      })
    return () => {
      mounted = false
    }
  }, [open, booking, form])

  const handleSubmit = async () => {
    if (!booking) return
    try {
      const values = await form.validateFields()
      setLoading(true)
      const payload: IPaymentRecordRequest = {
        method: values.method,
        amount: values.amount,
        note: values.note || undefined
      }
      const res = await BookingApi.recordPayment(booking.id, payload)
      if (res.data?.status === 200) {
        notify({ type: ENotify.SUCCESS, message: res.data.message || 'Ghi nhận thanh toán thành công' })
        form.resetFields()
        onSuccess()
        onClose()
      } else {
        notify({ type: ENotify.ERROR, message: res.data?.message || 'Có lỗi xảy ra' })
      }
    } catch (error: any) {
      if (error?.errorFields) return
      notify({
        type: ENotify.ERROR,
        message: error?.response?.data?.message || 'Không thể ghi nhận thanh toán'
      })
    } finally {
      setLoading(false)
    }
  }

  if (!booking) return null

  const paid = detail?.paidAmount ?? booking.paidAmount ?? 0
  const remaining = detail?.remaining ?? Math.max(0, (booking.totalPrice || 0) - paid)

  return (
    <Modal
      open={open}
      title={
        <Space>
          <PayCircleOutlined style={{ color: '#52c41a' }}/>
          <span>Thanh toán: {booking.bookingCode}</span>
        </Space>
      }
      onCancel={onClose}
      onOk={handleSubmit}
      okText="Ghi nhận thanh toán"
      confirmLoading={loading}
      okButtonProps={{ style: { backgroundColor: '#52c41a', borderColor: '#52c41a' } }}
      width={520}
      destroyOnClose
    >
      <Form form={form} layout="vertical">
        <Alert
          type="info"
          showIcon
          message={`Tổng cần thu: ${formatVND(detail?.payableAmount ?? booking.totalPrice)}`}
          description={
            <div>
              <div>
                Đã thanh toán:{' '}
                <strong style={{ color: '#389e0d' }}>{formatVND(paid)}</strong>
              </div>
              <div>
                Còn lại:{' '}
                <strong style={{ color: '#d46b08', fontSize: 14 }}>{formatVND(remaining)}</strong>
              </div>
              <div style={{ marginTop: 4, color: '#999', fontSize: 12 }}>
                Khách: {booking.customerName} · Nhận phòng{' '}
                {dayjs(booking.checkInDate).format('DD/MM/YYYY')}
              </div>
            </div>
          }
          style={{ marginBottom: 16 }}
        />

        <Form.Item name="method" label="Phương thức thực tế" rules={[{ required: true }]}>
          <Select options={METHOD_OPTIONS} placeholder="Chọn phương thức" style={{ width: '100%' }}/>
        </Form.Item>

        <Form.Item
          name="amount"
          label="Số tiền"
          rules={[{ required: true, message: 'Nhập số tiền' }]}
        >
          <InputNumber
            min={1000}
            max={remaining > 0 ? remaining : undefined}
            step={10000}
            formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
            parser={(value) => Number(value?.replace(/\$\s?|(,*)/g, '') || 0) as any}
            style={{ width: '100%' }}
            placeholder="Nhập số tiền thực thu"
          />
        </Form.Item>

        <Form.Item name="note" label="Ghi chú">
          <Input.TextArea rows={2} placeholder="Ghi chú thêm (nếu có)" maxLength={500}/>
        </Form.Item>
      </Form>
    </Modal>
  )
}

export default RecordPaymentModal
