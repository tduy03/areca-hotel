import { FC } from 'react'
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
  Row,
  Select,
  Space
} from 'antd'
import { notify } from 'src/utils/notify.util'
import { ENotify } from 'src/constants/enum'
import { useRoomCrud } from '../hooks/useRoomCrud'
import { useRoomTypeOptions } from '../hooks/useRoomTypeOptions'
import { ROOM_STATUS_OPTIONS } from '../constants/room.constants'
import { IRoomCreateRequest } from '../types/room.types'
import { audit } from '../../../utils/audit'

interface RoomCreatePageProps {
  onBack: () => void
}

const RoomCreatePage: FC<RoomCreatePageProps> = ({ onBack }) => {
  const [form] = Form.useForm()
  const { createRoom, loading } = useRoomCrud()
  const { options: roomTypeOptions, loading: roomTypeLoading } = useRoomTypeOptions()

  const handleSubmit = async (values: any) => {
    try {
      const payload: IRoomCreateRequest = {
        roomTypeId: values.roomTypeId,
        roomNumber: String(values.roomNumber || '').trim(),
        roomName: values.roomName?.trim() || null,
        floor: values.floor?.trim() || null,
        status: values.status,
        note: values.note?.trim() || null
      }

      const response = await createRoom(payload)
      if (response && (response.status === 201 || response.status === 200)) {
        notify({ type: ENotify.SUCCESS, message: response.message || 'Tạo phòng thành công' })
        audit('Phòng', 'Tạo phòng', payload.roomNumber)
        onBack()
      } else {
        notify({ type: ENotify.ERROR, message: response?.message || 'Tạo phòng thất bại' })
      }
    } catch (error: any) {
      notify({
        type: ENotify.ERROR,
        message: error?.response?.data?.message || 'Tạo phòng thất bại'
      })
    }
  }

  return (
    <div style={{ maxWidth: 800, margin: '0 auto' }}>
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
            <h1>Thêm phòng mới</h1>
            <p>Khai báo phòng trực thuộc một loại phòng đã có trong hệ thống.</p>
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
          initialValues={{ status: 'AVAILABLE' }}
        >
          <Row gutter={24}>
            <Col xs={24} md={12}>
              <Form.Item
                label="Số phòng"
                name="roomNumber"
                rules={[
                  { required: true, message: 'Số phòng là bắt buộc' },
                  { max: 20, message: 'Không quá 20 ký tự' }
                ]}
              >
                <Input placeholder="VD: 101"/>
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item
                label="Tên phòng"
                name="roomName"
                rules={[{ max: 100, message: 'Không quá 100 ký tự' }]}
              >
                <Input placeholder="VD: Phòng Superior hướng vườn"/>
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item label="Loại phòng" name="roomTypeId" rules={[{ required: true, message: 'Vui lòng chọn loại phòng' }]}>
                <Select
                  placeholder="Chọn loại phòng"
                  loading={roomTypeLoading}
                  options={roomTypeOptions}
                />
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item
                label="Tầng"
                name="floor"
                rules={[{ max: 20, message: 'Không quá 20 ký tự' }]}
              >
                <Input placeholder="VD: 1, 2, 3... hoặc Trệt, Lầu 1"/>
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item label="Trạng thái" name="status">
                <Select options={ROOM_STATUS_OPTIONS}/>
              </Form.Item>
            </Col>

            <Col xs={24}>
              <Form.Item label="Ghi chú" name="note">
                <Input.TextArea rows={3} placeholder="Ghi chú phòng (tùy chọn)"/>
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
                Tạo phòng
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Card>
    </div>
  )
}

export default RoomCreatePage
