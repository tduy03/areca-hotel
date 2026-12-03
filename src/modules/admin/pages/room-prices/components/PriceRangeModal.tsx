import { FC, useEffect, useState } from 'react'
import { Button, DatePicker, Form, Input, InputNumber, Modal, Select, Space, Checkbox } from 'antd'
import dayjs, { Dayjs } from 'dayjs'
import { notify } from 'src/utils/notify.util'
import { ENotify } from 'src/constants/enum'
import { SaveOutlined } from '@ant-design/icons'
import { useRoomTypeOptions } from '../../rooms/hooks/useRoomTypeOptions'
import { useRoomPriceCrud } from '../hooks/useRoomPriceCrud'
import { PRICE_TYPE_OPTIONS } from '../constants/room-price.constants'
import { IUpdatePriceRangeRequest } from '../types/room-price.types'
import { audit } from '../../../utils/audit'

interface PriceRangeModalProps {
  open: boolean
  defaultRoomTypeId?: number
  defaultStartDate?: Dayjs
  defaultEndDate?: Dayjs
  defaultPriceType?: string
  canUpdate: boolean
  onClose: () => void
  onSuccess: () => void
}

const toApiDate = (d: Dayjs) => d.toISOString()

const PriceRangeModal: FC<PriceRangeModalProps> = ({
  open,
  defaultRoomTypeId,
  defaultStartDate,
  defaultEndDate,
  defaultPriceType,
  canUpdate,
  onClose,
  onSuccess
}) => {
  const [form] = Form.useForm()
  const { updatePriceRange, loading } = useRoomPriceCrud()
  const { options: roomTypeOptions, loading: roomTypeLoading } = useRoomTypeOptions()
  const [range, setRange] = useState<[Dayjs, Dayjs] | null>(null)

  useEffect(() => {
    if (open) {
      const start = defaultStartDate || dayjs().startOf('day')
      const end = defaultEndDate || start.clone()
      setRange([start, end])
      form.setFieldsValue({
        roomTypeId: defaultRoomTypeId,
        priceType: defaultPriceType || 'DEFAULT',
        priority: 1,
        overrideExisting: true
      })
    }
  }, [open, defaultRoomTypeId, defaultStartDate, defaultEndDate, defaultPriceType])

  const handleRangeChange = (dates: [Dayjs | null, Dayjs | null] | null) => {
    if (dates && dates[0] && dates[1]) {
      setRange([dates[0], dates[1]])
    } else {
      setRange(null)
    }
  }

  const handleSubmit = async (values: any) => {
    if (!range) {
      notify({ type: ENotify.ERROR, message: 'Vui lòng chọn khoảng ngày áp dụng' })
      return
    }

    try {
      const payload: IUpdatePriceRangeRequest = {
        roomTypeId: values.roomTypeId,
        startDate: toApiDate(range[0]),
        endDate: toApiDate(range[1]),
        price: Number(values.price) || 0,
        priceType: values.priceType,
        priority: Number(values.priority) || 0,
        name: values.name?.trim() || null,
        overrideExisting: Boolean(values.overrideExisting)
      }

      const response = await updatePriceRange(payload)
      if (response && response.status === 200) {
        notify({ type: ENotify.SUCCESS, message: response.message || 'Cập nhật giá thành công' })
        audit('Giá phòng', 'Cập nhật giá theo khoảng ngày', `${payload.roomTypeId}: ${payload.startDate} → ${payload.endDate}`)
        onClose()
        onSuccess()
      } else {
        notify({ type: ENotify.ERROR, message: response?.message || 'Cập nhật giá thất bại' })
      }
    } catch (error: any) {
      notify({
        type: ENotify.ERROR,
        message: error?.response?.data?.message || 'Cập nhật giá thất bại'
      })
    }
  }

  return (
    <Modal
      open={open}
      title="Cập nhật giá theo khoảng ngày"
      width={600}
      footer={null}
      onCancel={onClose}
    >
      <Form
        form={form}
        layout="vertical"
        onFinish={handleSubmit}
        autoComplete="off"
      >
        <Form.Item
          label="Hạng phòng"
          name="roomTypeId"
          rules={[{ required: true, message: 'Vui lòng chọn hạng phòng' }]}
        >
          <Select
            placeholder="Chọn hạng phòng"
            loading={roomTypeLoading}
            options={roomTypeOptions}
            disabled={Boolean(defaultRoomTypeId)}
          />
        </Form.Item>

        <Form.Item label="Khoảng ngày áp dụng" required>
          <DatePicker.RangePicker
            value={range}
            onChange={handleRangeChange}
            format="DD/MM/YYYY"
            style={{ width: '100%' }}
          />
        </Form.Item>

        <Form.Item
          label="Giá"
          name="price"
          rules={[{ required: true, message: 'Giá là bắt buộc' }]}
        >
          <InputNumber
            min={0}
            style={{ width: '100%' }}
            placeholder="VD: 1500000"
            formatter={(value: any) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, '.')}
            parser={(value: any) => value.replace(/\./g, '')}
            addonAfter="đ"
          />
        </Form.Item>

        <Form.Item label="Loại giá" name="priceType" rules={[{ required: true, message: 'Vui lòng chọn loại giá' }]}>
          <Select options={PRICE_TYPE_OPTIONS}/>
        </Form.Item>

        <Form.Item label="Tên bảng giá (tùy chọn)" name="name">
          <Input placeholder="VD: Giá cao điểm cuối tuần 09/2026"/>
        </Form.Item>

        <Form.Item label="Độ ưu tiên" name="priority">
          <InputNumber min={0} style={{ width: '100%' }}/>
        </Form.Item>

        <Form.Item name="overrideExisting" valuePropName="checked">
          <Checkbox>Ghi đè bảng giá đã tồn tại trong khoảng ngày</Checkbox>
        </Form.Item>

        <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
          <Space size="middle">
            <Button onClick={onClose} disabled={loading}>
              Hủy bỏ
            </Button>
            <Button
              type="primary"
              htmlType="submit"
              loading={loading}
              disabled={!canUpdate}
              icon={<SaveOutlined/>}
            >
              Lưu giá
            </Button>
          </Space>
        </Form.Item>
      </Form>
    </Modal>
  )
}

export default PriceRangeModal
