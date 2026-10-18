import { FC, useEffect, useMemo, useState } from 'react'
import { DatePicker, Form, Input, InputNumber, Select, Button, Card, Col, Divider, Row, Space } from 'antd'
import { Dayjs } from 'dayjs'
import { ArrowLeftOutlined, SaveOutlined } from '@ant-design/icons'
import { notify } from 'src/utils/notify.util'
import { ENotify } from 'src/constants/enum'
import { useRoomTypeOptions } from '../../rooms/hooks/useRoomTypeOptions'
import { useRoomPriceCrud } from '../hooks/useRoomPriceCrud'
import { RoomPriceApi } from '../api/room-price.api'
import { IRoomPrice, IRoomPriceCreateRequest } from '../types/room-price.types'
import { PRICE_STATUS_OPTIONS, PRICE_TYPE_OPTIONS } from '../constants/room-price.constants'
import { audit } from '../../../utils/audit'

interface RoomPriceCreatePageProps {
  onBack: () => void
}

const toApiDate = (d: Dayjs) => d.format('YYYY-MM-DD')

const formatMoney = (n: number) => `${Math.round(n)}`.replace(/\B(?=(\d{3})+(?!\d))/g, '.') + 'đ'

const RoomPriceCreatePage: FC<RoomPriceCreatePageProps> = ({ onBack }) => {
  const [form] = Form.useForm()
  const { createRoomPrice, loading } = useRoomPriceCrud()
  const { options: roomTypeOptionsBase, loading: roomTypeLoading } = useRoomTypeOptions()
  const [range, setRange] = useState<[Dayjs, Dayjs] | null>(null)
  const [pricedMap, setPricedMap] = useState<Map<number, IRoomPrice>>(new Map())

  useEffect(() => {
    let active = true
    const loadPrices = async () => {
      try {
        const response = await RoomPriceApi.getAll({ pageNumber: 1, pageSize: 1000, status: 'ACTIVE' })
        if (active && response.data.status === 200 && response.data.data?.items) {
          const map = new Map<number, IRoomPrice>()
          for (const p of response.data.data.items) {
            const current = map.get(p.roomTypeId)
            if (
              !current ||
              p.priority > current.priority ||
              (p.priority === current.priority && p.id > current.id)
            ) {
              map.set(p.roomTypeId, p)
            }
          }
          setPricedMap(map)
        }
      } catch {
        // ignore
      }
    }
    loadPrices()
    return () => {
      active = false
    }
  }, [])

  const roomTypeOptions = useMemo(
    () =>
      roomTypeOptionsBase.map((opt) => {
        const priced = pricedMap.get(opt.value)
        if (!priced) return opt
        return {
          ...opt,
          label: `${opt.label} — Đã có giá: ${formatMoney(priced.price)}`,
          disabled: true
        }
      }),
    [roomTypeOptionsBase, pricedMap]
  )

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
      const payload: IRoomPriceCreateRequest = {
        roomTypeId: values.roomTypeId,
        name: values.name?.trim() || null,
        startDate: toApiDate(range[0]),
        endDate: toApiDate(range[1]),
        price: Number(values.price) || 0,
        priceType: values.priceType,
        priority: Number(values.priority) || 0,
        status: values.status
      }

      const response = await createRoomPrice(payload)
      if (response && (response.status === 201 || response.status === 200)) {
        notify({ type: ENotify.SUCCESS, message: response.message || 'Tạo bảng giá thành công' })
        audit('Giá phòng', 'Tạo bảng giá', payload.name || `${payload.roomTypeId}: ${payload.startDate}`)
        onBack()
      } else {
        notify({ type: ENotify.ERROR, message: response?.message || 'Tạo bảng giá thất bại' })
      }
    } catch (error: any) {
      notify({
        type: ENotify.ERROR,
        message: error?.response?.data?.message || 'Tạo bảng giá thất bại'
      })
    }
  }

  return (
    <div style={{ maxWidth: 800, margin: '0 auto' }}>
      <div style={{ marginBottom: 16 }}>
        <Button icon={<ArrowLeftOutlined/>} onClick={onBack} style={{ marginBottom: 12 }}>
          Quay lại danh sách
        </Button>
        <div className="page-heading" style={{ marginBottom: 0 }}>
          <div>
            <h1>Thêm bảng giá</h1>
            <p>Tạo bảng giá áp dụng cho loại phòng trong một khoảng ngày cụ thể.</p>
          </div>
        </div>
      </div>

      <Card
        variant="borderless"
        style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.08)', borderRadius: 8 }}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          autoComplete="off"
          initialValues={{ status: 'ACTIVE', priceType: 'DEFAULT', priority: 1 }}
        >
          <Row gutter={24}>
            <Col xs={24} md={12}>
              <Form.Item
                label="Loại phòng"
                name="roomTypeId"
                rules={[{ required: true, message: 'Vui lòng chọn loại phòng' }]}
              >
                <Select
                  showSearch
                  optionFilterProp="label"
                  placeholder="Tìm và chọn loại phòng"
                  loading={roomTypeLoading}
                  options={roomTypeOptions}
                  notFoundContent="Không tìm thấy loại phòng"
                />
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item label="Tên bảng giá" name="name">
                <Input placeholder="VD: Giá cơ bản 2026, Giá cuối tuần..."/>
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item label="Khoảng ngày áp dụng" required>
                <DatePicker.RangePicker
                  value={range}
                  onChange={handleRangeChange}
                  format="DD/MM/YYYY"
                  style={{ width: '100%' }}
                />
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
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
            </Col>

            <Col xs={24} md={12}>
              <Form.Item label="Loại giá" name="priceType">
                <Select options={PRICE_TYPE_OPTIONS}/>
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item label="Độ ưu tiên" name="priority">
                <InputNumber min={0} style={{ width: '100%' }}/>
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item label="Trạng thái" name="status">
                <Select options={PRICE_STATUS_OPTIONS}/>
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
                Tạo bảng giá
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Card>
    </div>
  )
}

export default RoomPriceCreatePage
