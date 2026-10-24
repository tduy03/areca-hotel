import { FC, useEffect, useState } from 'react'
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
  Space
} from 'antd'
import { notify } from 'src/utils/notify.util'
import { ENotify } from 'src/constants/enum'
import { useHistory } from 'react-router-dom'
import RoomTypeImagesField from '../components/RoomTypeImagesField'
import VR360FilesField from '../components/VR360FilesField'
import { useRoomTypeCrud } from '../hooks/useRoomTypeCrud'
import { AmenityApi } from '../api/amenity.api'
import { ROOM_TYPE_STATUS_OPTIONS, ROOM_VIEW_OPTIONS } from '../constants/room-type.constants'
import { IRoomTypeCreateRequest } from '../types/room-type.types'
import { audit } from '../../../utils/audit'

interface RoomTypeCreatePageProps {
  onBack?: () => void
}

const RoomTypeCreatePage: FC<RoomTypeCreatePageProps> = ({ onBack }) => {
  const history = useHistory()
  const [form] = Form.useForm()
  const { createRoomType, loading } = useRoomTypeCrud()
  const [amenityOptions, setAmenityOptions] = useState<{ label: string; value: number }[]>([])
  const [amenityLoading, setAmenityLoading] = useState(false)

  useEffect(() => {
    let active = true
    const loadOptions = async () => {
      try {
        setAmenityLoading(true)
        const response = await AmenityApi.getOptions()
        if (active && response.data.status === 200 && response.data.data) {
          setAmenityOptions(
            (response.data.data as any[]).map((a) => ({
              label: a.name,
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

  const handleGoBack = () => {
    if (onBack) onBack()
    else history.push('/admin/room-types')
  }

  const handleSubmit = async (values: any) => {
    try {
      const payload: IRoomTypeCreateRequest = {
        code: String(values.code || '').trim(),
        name: String(values.name || '').trim(),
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

      const response = await createRoomType(payload)
      if (response && (response.status === 201 || response.status === 200)) {
        notify({ type: ENotify.SUCCESS, message: response.message || 'Tạo hạng phòng thành công' })
        audit('Hạng phòng', 'Tạo hạng phòng', payload.name)
        handleGoBack()
      } else {
        notify({ type: ENotify.ERROR, message: response?.message || 'Tạo hạng phòng thất bại' })
      }
    } catch (error: any) {
      notify({
        type: ENotify.ERROR,
        message: error?.response?.data?.message || 'Tạo hạng phòng thất bại'
      })
    }
  }

  return (
    <div style={{ maxWidth: 1000, margin: '0 auto' }}>
      <div style={{ marginBottom: 16 }}>
        <Button
          icon={<ArrowLeftOutlined/>}
          onClick={handleGoBack}
          style={{ marginBottom: 12 }}
        >
          Quay lại danh sách
        </Button>
        <div className="page-heading" style={{ marginBottom: 0 }}>
          <div>
            <h1>Thêm hạng phòng mới</h1>
            <p>
              Tạo hạng phòng / hạng phòng kèm hình ảnh, tiện nghi và URL tham quan VR360.
            </p>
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
          initialValues={{
            status: 'ACTIVE',
            maxAdults: 2,
            beds: 1,
            area: 25
          }}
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
                <Input placeholder="VD: SUPERIOR, DELUXE, SUITE..." style={{ textTransform: 'uppercase' }}/>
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
              <Button onClick={handleGoBack} disabled={loading}>
                Hủy bỏ
              </Button>
              <Button
                type="primary"
                htmlType="submit"
                loading={loading}
                icon={<SaveOutlined/>}
              >
                Tạo hạng phòng
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Card>
    </div>
  )
}

export default RoomTypeCreatePage
