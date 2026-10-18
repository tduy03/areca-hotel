import { FC, useEffect, useState } from 'react'
import { DatePicker, Form, Input, InputNumber, Select, Button, Card, Col, Divider, Row, Space, Spin, Tag } from 'antd'
import dayjs, { Dayjs } from 'dayjs'
import { ArrowLeftOutlined, SaveOutlined } from '@ant-design/icons'
import { notify } from 'src/utils/notify.util'
import { ENotify } from 'src/constants/enum'
import { useRoomTypeOptions } from '../../rooms/hooks/useRoomTypeOptions'
import { useRoomPriceCrud } from '../hooks/useRoomPriceCrud'
import { PRICE_STATUS_OPTIONS, PRICE_TYPE_OPTIONS } from '../constants/room-price.constants'
import { IRoomPriceUpdateRequest } from '../types/room-price.types'
import { audit } from '../../../utils/audit'

interface RoomPriceEditPageProps {
  priceId: number
  onBack: () => void
}

const toApiDate = (d: Dayjs) => d.format('YYYY-MM-DD')

const RoomPriceEditPage: FC<RoomPriceEditPageProps> = ({ priceId, onBack }) => {
  const [form] = Form.useForm()
  const { getRoomPrice, updateRoomPrice, loading, detailLoading } = useRoomPriceCrud()
  const { options: roomTypeOptions, loading: roomTypeLoading } = useRoomTypeOptions()
  const [range, setRange] = useState<[Dayjs, Dayjs] | null>(null)
  const [currentCode, setCurrentCode] = useState('')

  useEffect(() => {
    const fetchDetail = async () => {
      try {
        const response = await getRoomPrice(priceId)
        if (response && response.status === 200 && response.data) {
          const data = response.data
          const start = dayjs(data.startDate).startOf('day')
          const end = dayjs(data.endDate).startOf('day')
          setRange([start, end])
          setCurrentCode(data.name || '')
          form.setFieldsValue({
            roomTypeId: data.roomTypeId,
            name: data.name,
            price: data.price,
            priceType: data.priceType,
            priority: data.priority,
            status: data.status
          })
        } else {
          notify({ type: ENotify.ERROR, message: 'Không tìm thấy bảng giá' })
          onBack()
        }
      } catch {
        notify({ type: ENotify.ERROR, message: 'Lỗi khi tải thông tin bảng giá' })
        onBack()
      }
    }

    if (priceId) {
      fetchDetail()
    }
  }, [priceId])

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
      const payload: IRoomPriceUpdateRequest = {
        roomTypeId: values.roomTypeId,
        name: values.name?.trim() || null,
        startDate: toApiDate(range[0]),
        endDate: toApiDate(range[1]),
        price: Number(values.price) || 0,
        priceType: values.priceType,
        priority: Number(values.priority) || 0,
        status: values.status
      }

      const response = await updateRoomPrice(priceId, payload)
      if (response && (response.status === 200 || response.status === 201)) {
        notify({ type: ENotify.SUCCESS, message: response.message || 'Cập nhật bảng giá thành công' })
        audit('Giá phòng', 'Cập nhật bảng giá', payload.name || String(priceId))
        onBack()
      } else {
        notify({ type: ENotify.ERROR, message: response?.message || 'Cập nhật thất bại' })
      }
    } catch (error: any) {
      notify({
        type: ENotify.ERROR,
        message: error?.response?.data?.message || 'Cập nhật bảng giá thất bại'
      })
    }
  }

  if (detailLoading) {
    return (
      <Card style={{ textAlign: 'center', padding: '60px 0' }}>
        <Spin size="large"><div style={{ padding: '20px 0', color: '#999' }}>Đang tải dữ liệu...</div></Spin>
      </Card>
    )
  }

  return (
    <div style={{ maxWidth: 800, margin: '0 auto' }}>
      <div style={{ marginBottom: 16 }}>
        <Button icon={<ArrowLeftOutlined/>} onClick={onBack} style={{ marginBottom: 12 }}>
          Quay lại danh sách
        </Button>
        <div className="page-heading" style={{ marginBottom: 0 }}>
          <div>
            <h1>
              Chỉnh sửa bảng giá{' '}
              {currentCode && <Tag color="cyan">{currentCode}</Tag>}
            </h1>
            <p>Cập nhật bảng giá áp dụng cho loại phòng.</p>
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
        >
          <Row gutter={24}>
            <Col xs={24} md={12}>
              <Form.Item
                label="Loại phòng"
                name="roomTypeId"
                rules={[{ required: true, message: 'Vui lòng chọn loại phòng' }]}
              >
                <Select
                  placeholder="Chọn loại phòng"
                  loading={roomTypeLoading}
                  options={roomTypeOptions}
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
                Lưu thay đổi
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Card>
    </div>
  )
}

export default RoomPriceEditPage
