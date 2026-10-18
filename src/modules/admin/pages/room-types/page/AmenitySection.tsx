import { FC, useState } from 'react'
import { PlusOutlined, SaveOutlined, SearchOutlined } from '@ant-design/icons'
import {
  Button,
  Form,
  Input,
  InputNumber,
  Modal,
  Select,
  Space
} from 'antd'
import { notify } from 'src/utils/notify.util'
import { ENotify } from 'src/constants/enum'
import AmenityTable from '../components/AmenityTable'
import { useAmenities } from '../hooks/useAmenities'
import { useAmenityCrud } from '../hooks/useAmenityCrud'
import { AMENITY_STATUS_OPTIONS } from '../constants/room-type.constants'
import { IAmenity, IAmenityCreateRequest, IAmenityUpdateRequest } from '../types/room-type.types'
import { audit } from '../../../utils/audit'

interface AmenitySectionProps {
  canCreate: boolean
  canUpdate: boolean
  canDelete: boolean
}

const AmenitySection: FC<AmenitySectionProps> = ({ canCreate, canUpdate, canDelete }) => {
  const {
    items,
    loading,
    page,
    pageSize,
    total,
    keyword,
    status,
    hasActiveFilters,
    onSearch,
    onStatusChange,
    onTableChange,
    onResetFilters,
    refetch
  } = useAmenities()

  const { createAmenity, updateAmenity, deleteAmenity, loading: actionLoading } = useAmenityCrud()
  const [form] = Form.useForm()
  const [modalOpen, setModalOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<IAmenity | null>(null)

  const handleOpenCreate = () => {
    setEditingItem(null)
    form.resetFields()
    setModalOpen(true)
  }

  const handleOpenEdit = (item: IAmenity) => {
    setEditingItem(item)
    form.setFieldsValue({
      code: item.code,
      name: item.name,
      description: item.description,
      status: item.status,
      sortOrder: item.sortOrder
    })
    setModalOpen(true)
  }

  const handleSubmit = async (values: any) => {
    try {
      if (editingItem) {
        const payload: IAmenityUpdateRequest = {
          code: values.code?.trim(),
          name: values.name?.trim(),
          description: values.description?.trim() || null,
          status: values.status,
          sortOrder: values.sortOrder
        }
        const response = await updateAmenity(editingItem.id, payload)
        if (response && (response.status === 200 || response.status === 201)) {
          notify({ type: ENotify.SUCCESS, message: response.message || 'Cập nhật tiện nghi thành công' })
          audit('Tiện nghi', 'Cập nhật tiện nghi', payload.name || String(editingItem.id))
          setModalOpen(false)
          refetch()
        } else {
          notify({ type: ENotify.ERROR, message: response?.message || 'Cập nhật thất bại' })
        }
      } else {
        const payload: IAmenityCreateRequest = {
          code: String(values.code || '').trim(),
          name: String(values.name || '').trim(),
          description: values.description?.trim() || null,
          status: values.status,
          sortOrder: values.sortOrder || 0
        }
        const response = await createAmenity(payload)
        if (response && (response.status === 201 || response.status === 200)) {
          notify({ type: ENotify.SUCCESS, message: response.message || 'Tạo tiện nghi thành công' })
          audit('Tiện nghi', 'Tạo tiện nghi', payload.name)
          setModalOpen(false)
          refetch()
        } else {
          notify({ type: ENotify.ERROR, message: response?.message || 'Tạo tiện nghi thất bại' })
        }
      }
    } catch (error: any) {
      notify({
        type: ENotify.ERROR,
        message: error?.response?.data?.message || 'Lưu tiện nghi thất bại'
      })
    }
  }

  const handleDelete = async (item: IAmenity) => {
    try {
      await deleteAmenity(item.id)
      notify({ type: ENotify.SUCCESS, message: `Đã xóa tiện nghi "${item.name}"` })
      audit('Tiện nghi', 'Xóa tiện nghi', item.name)
      refetch()
    } catch (error: any) {
      notify({
        type: ENotify.ERROR,
        message: error?.response?.data?.message || 'Xóa tiện nghi thất bại'
      })
    }
  }

  return (
    <>
      <div className="toolbar">
        <Input
          placeholder="Tìm kiếm mã, tên tiện nghi..."
          prefix={<SearchOutlined/>}
          value={keyword}
          onChange={(e) => onSearch(e.target.value)}
          allowClear
          style={{ maxWidth: 320 }}
        />

        <Select
          placeholder="Tất cả trạng thái"
          allowClear
          value={status}
          onChange={onStatusChange}
          style={{ minWidth: 160 }}
          options={AMENITY_STATUS_OPTIONS}
        />

        {hasActiveFilters && (
          <Button onClick={onResetFilters}>Đặt lại bộ lọc</Button>
        )}

        <Button
          type="primary"
          icon={<PlusOutlined/>}
          disabled={!canCreate}
          onClick={handleOpenCreate}
        >
          Thêm tiện nghi
        </Button>
      </div>

      <section className="panel table-panel">
        <AmenityTable
          items={items}
          loading={loading}
          page={page}
          pageSize={pageSize}
          total={total}
          onTableChange={onTableChange}
          onEdit={handleOpenEdit}
          onDelete={handleDelete}
          canUpdate={canUpdate}
          canDelete={canDelete}
        />
      </section>

      <Modal
        open={modalOpen}
        title={editingItem ? 'Chỉnh sửa tiện nghi' : 'Thêm tiện nghi mới'}
        onCancel={() => setModalOpen(false)}
        footer={null}
        width={560}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          autoComplete="off"
          initialValues={{ status: 'ACTIVE', sortOrder: 0 }}
        >
          <Form.Item
            label="Mã tiện nghi"
            name="code"
            rules={[
              { required: true, message: 'Mã tiện nghi là bắt buộc' },
              { max: 50, message: 'Không quá 50 ký tự' }
            ]}
          >
            <Input placeholder="VD: WIFI, AC..." style={{ textTransform: 'uppercase' }}/>
          </Form.Item>

          <Form.Item
            label="Tên tiện nghi"
            name="name"
            rules={[
              { required: true, message: 'Tên tiện nghi là bắt buộc' },
              { max: 200, message: 'Không quá 200 ký tự' }
            ]}
          >
            <Input placeholder="VD: Wi-Fi tốc độ cao"/>
          </Form.Item>

          <Form.Item label="Mô tả" name="description">
            <Input.TextArea rows={2} placeholder="Mô tả tiện nghi (tùy chọn)"/>
          </Form.Item>

          <Form.Item label="Thứ tự hiển thị" name="sortOrder">
            <InputNumber min={0} style={{ width: '100%' }}/>
          </Form.Item>

          <Form.Item label="Trạng thái" name="status">
            <Select options={AMENITY_STATUS_OPTIONS}/>
          </Form.Item>

          <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
            <Space size="middle">
              <Button onClick={() => setModalOpen(false)} disabled={actionLoading}>
                Hủy bỏ
              </Button>
              <Button
                type="primary"
                htmlType="submit"
                loading={actionLoading}
                icon={<SaveOutlined/>}
              >
                {editingItem ? 'Lưu thay đổi' : 'Tạo tiện nghi'}
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </>
  )
}

export default AmenitySection
