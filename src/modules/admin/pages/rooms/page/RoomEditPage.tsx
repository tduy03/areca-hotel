import { FC, useEffect } from 'react'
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
  Space,
  Spin,
  Tag
} from 'antd'
import { notify } from 'src/utils/notify.util'
import { ENotify } from 'src/constants/enum'
import { useRoomCrud } from '../hooks/useRoomCrud'
import { useRoomTypeOptions } from '../hooks/useRoomTypeOptions'
import { ROOM_STATUS_OPTIONS } from '../constants/room.constants'
import { IRoomUpdateRequest } from '../types/room.types'
import { audit } from '../../../utils/audit'

interface RoomEditPageProps {
  roomId: number
  onBack: () => void
}

const RoomEditPage: FC<RoomEditPageProps> = ({ roomId, onBack }) => {
  const [form] = Form.useForm()
  const { getRoom, updateRoom, loading, detailLoading } = useRoomCrud()
  const { options: roomTypeOptions, loading: roomTypeLoading } = useRoomTypeOptions()

  useEffect(() => {
    const fetchDetail = async () => {
      try {
        const response = await getRoom(roomId)
        if (response && response.status === 200 && response.data) {
          const data = response.data
          form.setFieldsValue({
            roomTypeId: data.roomTypeId,
            roomNumber: data.roomNumber,
            roomName: data.roomName,
            floor: data.floor,
            status: data.status,
            note: data.note
          })
        } else {
          notify({ type: ENotify.ERROR, message: 'Không tìm thấy phòng' })
          onBack()
        }
      } catch {
        notify({ type: ENotify.ERROR, message: 'Lỗi khi tải thông tin phòng' })
        onBack()
      }
    }

    if (roomId) {
      fetchDetail()
    }
  }, [roomId])

  const handleSubmit = async (values: any) => {
    try {
      const payload: IRoomUpdateRequest = {
        roomTypeId: values.roomTypeId,
        roomNumber: values.roomNumber?.trim(),
        roomName: values.roomName?.trim() || null,
        floor: values.floor?.trim() || null,
        status: values.status,
        note: values.note?.trim() || null
      }

      const response = await updateRoom(roomId, payload)
      if (response && (response.status === 200 || response.status === 201)) {
        notify({ type: ENotify.SUCCESS, message: response.message || 'Cập nhật phòng thành công' })
        audit('Phòng', 'Cập nhật phòng', payload.roomNumber || String(roomId))
        onBack()
      } else {
        notify({ type: ENotify.ERROR, message: response?.message || 'Cập nhật thất bại' })
      }
    } catch (error: any) {
      notify({
        type: ENotify.ERROR,
        message: error?.response?.data?.message || 'Cập nhật phòng thất bại'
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
        <Button
          icon={<ArrowLeftOutlined/>}
          onClick={onBack}
          style={{ marginBottom: 12 }}
        >
          Quay lại danh sách
        </Button>
        <div className="page-heading" style={{ marginBottom: 0 }}>
          <div>
            <h1>
              Chỉnh sửa phòng{' '}
              {form.getFieldValue('roomNumber') && (
                <Tag color="cyan">{form.getFieldValue('roomNumber')}</Tag>
              )}
            </h1>
            <p>Cập nhật thông tin phòng.</p>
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
              <Form.Item label="Hạng phòng" name="roomTypeId" rules={[{ required: true, message: 'Vui lòng chọn hạng phòng' }]}>
                <Select
                  placeholder="Chọn hạng phòng"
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
                Lưu thay đổi
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Card>
    </div>
  )
}

export default RoomEditPage
