import { FC, useEffect, useRef, useState } from 'react'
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
  InputNumber,
  Row,
  Select,
  Space,
  Spin,
  Tag
} from 'antd'
import { notify } from 'src/utils/notify.util'
import { ENotify } from 'src/constants/enum'
import RoomTypeImagesField from '../components/RoomTypeImagesField'
import VR360FilesField from '../components/VR360FilesField'
import { useRoomTypeCrud } from '../hooks/useRoomTypeCrud'
import { AmenityApi } from '../api/amenity.api'
import { ROOM_TYPE_STATUS_OPTIONS, ROOM_VIEW_OPTIONS } from '../constants/room-type.constants'
import { IRoomTypeUpdateRequest } from '../types/room-type.types'
import { audit } from '../../../utils/audit'

interface RoomTypeEditPageProps {
  roomTypeId: number
  onBack: () => void
}

const RoomTypeEditPage: FC<RoomTypeEditPageProps> = ({ roomTypeId, onBack }) => {
  const [form] = Form.useForm()
  const { getRoomType, updateRoomType, loading, detailLoading } = useRoomTypeCrud()
  const [amenityOptions, setAmenityOptions] = useState<{ label: string; value: number }[]>([])
  const [amenityLoading, setAmenityLoading] = useState(false)
  const [roomCode, setRoomCode] = useState('')
  const mountedRef = useRef(true)

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
    }
  }, [])

  useEffect(() => {
    let active = true
    const loadOptions = async () => {
      try {
        setAmenityLoading(true)
        const response = await AmenityApi.getOptions()
        if (active && response.data.status === 200 && response.data.data) {
          setAmenityOptions(
            (response.data.data as any[]).map((a) => ({
              label: `${a.name}${a.code ? ` (${a.code})` : ''}`,
              value: a.id
            }))
          )
        }
      } catch {
        // ignore
      } finally {
        if (active) setAmenityLoading(false)
      }
    }
    loadOptions()
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    const fetchDetail = async () => {
      try {
        const response = await getRoomType(roomTypeId)
        if (response && response.status === 200 && response.data) {
          const data = response.data
          if (!mountedRef.current) return
          setRoomCode(data.code || '')
          form.setFieldsValue({
            code: data.code,
            name: data.name,
            area: data.area,
            bedrooms: data.bedrooms,
            bathrooms: data.bathrooms,
            beds: data.beds,
            maxAdults: data.maxAdults,
            maxChildren: data.maxChildren,
            extraBeds: data.extraBeds,
            description: data.description,
            status: data.status,
            vr360Url: data.vr360Url,
            viewType: data.viewType,
            images: (data.images || []).map((img) => ({
              imageUrl: img.imageUrl,
              thumbnailUrl: img.thumbnailUrl,
              isPrimary: img.isPrimary,
              sortOrder: img.sortOrder
            })),
            amenityIds: (data.amenities || []).map((a) => a.id)
          })
        } else {
          notify({ type: ENotify.ERROR, message: 'Không tìm thấy hạng phòng' })
          onBack()
        }
      } catch {
        notify({ type: ENotify.ERROR, message: 'Lỗi khi tải thông tin hạng phòng' })
        onBack()
      }
    }

    if (roomTypeId) {
      fetchDetail()
    }
  }, [roomTypeId])

  const handleSubmit = async (values: any) => {
    try {
      const payload: IRoomTypeUpdateRequest = {
        code: values.code?.trim(),
        name: values.name?.trim(),
        area: values.area ?? null,
        bedrooms: values.bedrooms ?? null,
        bathrooms: values.bathrooms ?? null,
        beds: values.beds ?? null,
        maxAdults: values.maxAdults ?? null,
        maxChildren: values.maxChildren ?? null,
        extraBeds: values.extraBeds ?? null,
        description: values.description?.trim() || null,
        status: values.status,
        vr360Url: values.vr360Url?.trim() || null,
        viewType: values.viewType || null,
        images: values.images || [],
        amenityIds: values.amenityIds || []
      }

      const response = await updateRoomType(roomTypeId, payload)
      if (response && (response.status === 200 || response.status === 201)) {
        notify({ type: ENotify.SUCCESS, message: response.message || 'Cập nhật hạng phòng thành công' })
        audit('Hạng phòng', 'Cập nhật hạng phòng', payload.name || String(roomTypeId))
        onBack()
      } else {
        notify({ type: ENotify.ERROR, message: response?.message || 'Cập nhật thất bại' })
      }
    } catch (error: any) {
      notify({
        type: ENotify.ERROR,
        message: error?.response?.data?.message || 'Cập nhật hạng phòng thất bại'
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
    <div style={{ maxWidth: 1000, margin: '0 auto' }}>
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
              Chỉnh sửa hạng phòng{' '}
              {roomCode && (
                <Tag color="cyan">{roomCode}</Tag>
              )}
            </h1>
            <p>Cập nhật thông tin hạng phòng / hạng phòng.</p>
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
                label="Mã hạng phòng"
                name="code"
                rules={[
                  { required: true, message: 'Mã hạng phòng là bắt buộc' },
                  { max: 50, message: 'Không quá 50 ký tự' }
                ]}
              >
                <Input placeholder="VD: SUPERIOR" style={{ textTransform: 'uppercase' }}/>
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item
                label="Tên hạng phòng"
                name="name"
                rules={[
                  { required: true, message: 'Tên hạng phòng là bắt buộc' },
                  { max: 200, message: 'Không quá 200 ký tự' }
                ]}
              >
                <Input placeholder="VD: Superior"/>
              </Form.Item>
            </Col>

            <Col xs={12} md={8}>
              <Form.Item label="Diện tích (m²)" name="area">
                <InputNumber min={0} style={{ width: '100%' }} placeholder="VD: 25"/>
              </Form.Item>
            </Col>

            <Col xs={12} md={8}>
              <Form.Item label="Số giường" name="beds">
                <InputNumber min={0} style={{ width: '100%' }} placeholder="VD: 1"/>
              </Form.Item>
            </Col>

            <Col xs={24} md={8}>
              <Form.Item
                label="Loại giường"
                name="bedType"
                rules={[{ max: 100, message: 'Không quá 100 ký tự' }]}
              >
                <Select
                  showSearch
                  allowClear
                  placeholder="Chọn hoặc nhập loại giường"
                  options={[
                    { value: '1 giường đơn', label: '1 giường đơn (Single)' },
                    { value: '2 giường đơn', label: '2 giường đơn (Twin)' },
                    { value: '1 giường đôi lớn', label: '1 giường đôi lớn (Double)' },
                    { value: '1 giường Queen', label: '1 giường Queen' },
                    { value: '1 giường King', label: '1 giường King' },
                    { value: '1 giường King + 1 giường đơn', label: '1 giường King + 1 giường đơn' },
                    { value: '2 giường Queen', label: '2 giường Queen' },
                    { value: 'Giường tầng (Bunk bed)', label: 'Giường tầng (Bunk bed)' }
                  ]}
                />
              </Form.Item>
            </Col>

            <Col xs={12} md={8}>
              <Form.Item label="Số phòng ngủ" name="bedrooms">
                <InputNumber min={0} style={{ width: '100%' }} placeholder="VD: 1"/>
              </Form.Item>
            </Col>

            <Col xs={12} md={6}>
              <Form.Item label="Số phòng tắm" name="bathrooms">
                <InputNumber min={0} style={{ width: '100%' }} placeholder="VD: 1"/>
              </Form.Item>
            </Col>

            <Col xs={12} md={6}>
              <Form.Item label="Người lớn tối đa" name="maxAdults">
                <InputNumber min={0} style={{ width: '100%' }} placeholder="VD: 2"/>
              </Form.Item>
            </Col>

            <Col xs={12} md={6}>
              <Form.Item label="Trẻ em tối đa" name="maxChildren">
                <InputNumber min={0} style={{ width: '100%' }} placeholder="VD: 1"/>
              </Form.Item>
            </Col>

            <Col xs={12} md={6}>
              <Form.Item label="Giường phụ" name="extraBeds">
                <InputNumber min={0} style={{ width: '100%' }} placeholder="VD: 0"/>
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item label="View phòng" name="viewType">
                <Select
                  allowClear
                  showSearch
                  placeholder="Chọn view phòng"
                  options={ROOM_VIEW_OPTIONS}
                />
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item label="Trạng thái" name="status">
                <Select options={ROOM_TYPE_STATUS_OPTIONS}/>
              </Form.Item>
            </Col>

            <Col xs={24}>
              <Form.Item
                label="File / URL tham quan VR360"
                name="vr360Url"
              >
                <VR360FilesField/>
              </Form.Item>
            </Col>

            <Col xs={24}>
              <Form.Item label="Mô tả" name="description">
                <Input.TextArea rows={3} placeholder="Mô tả hạng phòng"/>
              </Form.Item>
            </Col>

            <Col xs={24}>
              <Form.Item label="Hình ảnh hạng phòng" name="images">
                <RoomTypeImagesField/>
              </Form.Item>
            </Col>

            <Col xs={24}>
              <Form.Item label="Tiện nghi" name="amenityIds">
                <Select
                  mode="multiple"
                  allowClear
                  loading={amenityLoading}
                  placeholder="Chọn các tiện nghi cho hạng phòng"
                  options={amenityOptions}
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

export default RoomTypeEditPage
