import { useEffect, useMemo, useState } from 'react'
import axios from 'axios'
import { DeleteOutlined, EditOutlined, PlusOutlined, SaveOutlined, SearchOutlined } from '@ant-design/icons'
import { Button, Form, Input, InputNumber, Modal, Popconfirm, Select, Space, Table, Tag } from 'antd'
import { notify } from 'src/utils/notify.util'
import { ENotify } from 'src/constants/enum'

type AdditionalService = {
  id: number
  code: string
  name: string
  description: string
  price: number
  status: 'ACTIVE' | 'INACTIVE'
  sortOrder: number
}

const DEFAULT_SERVICES: AdditionalService[] = [
  { id: 1, code: 'SHUTTLE', name: 'Đưa đón sân bay khứ hồi', description: 'Xe Limousine đưa đón tận nơi 2 chiều an toàn, tiện nghi', price: 350000, status: 'ACTIVE', sortOrder: 1 },
  { id: 2, code: 'BBQ', name: 'Tiệc tối BBQ bên hồ', description: 'Bữa tối lãng mạn hải sản và thịt nướng bên hồ bơi resort', price: 600000, status: 'ACTIVE', sortOrder: 2 },
  { id: 3, code: 'SPA', name: 'Gói Spa thảo mộc 60 phút', description: 'Thư giãn toàn thân với tinh dầu thiên nhiên', price: 450000, status: 'ACTIVE', sortOrder: 3 },
  { id: 4, code: 'INSURANCE', name: 'Bảo hiểm du lịch nghỉ dưỡng', description: 'Bảo vệ quyền lợi chuyến đi lên tới 200.000.000đ', price: 120000, status: 'ACTIVE', sortOrder: 4 }
]

interface Props { canCreate: boolean; canUpdate: boolean; canDelete: boolean }

export default function AdditionalServicesSection({ canCreate, canUpdate, canDelete }: Props) {
  const [items, setItems] = useState<AdditionalService[]>([])
  const [loading, setLoading] = useState(true)
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState<string>()
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<AdditionalService | null>(null)
  const [saving, setSaving] = useState(false)
  const [form] = Form.useForm()

  const load = async () => {
    setLoading(true)
    try {
      const response = await axios.get('/api/admin/additional-services')
      setItems(Array.isArray(response.data?.data) ? response.data.data : DEFAULT_SERVICES)
    } catch {
      setItems(DEFAULT_SERVICES)
    } finally { setLoading(false) }
  }
  useEffect(() => { load() }, [])
  const persist = async (payload: Omit<AdditionalService, 'id'>, id?: number) => {
    setSaving(true)
    try {
      if (id) await axios.put(`/api/admin/additional-services/${id}`, payload)
      else await axios.post('/api/admin/additional-services', payload)
      await load()
      notify({ type: ENotify.SUCCESS, message: 'Đã lưu dịch vụ tiện ích bổ sung' })
      return true
    } catch (error: any) {
      notify({ type: ENotify.ERROR, message: error?.response?.data?.message || 'Không thể lưu dịch vụ bổ sung' })
      return false
    } finally { setSaving(false) }
  }
  const filtered = useMemo(() => items.filter((item) => {
    const text = `${item.code} ${item.name} ${item.description}`.toLowerCase()
    return (!query || text.includes(query.toLowerCase())) && (!status || item.status === status)
  }).sort((a, b) => a.sortOrder - b.sortOrder), [items, query, status])
  const openCreate = () => { setEditing(null); form.setFieldsValue({ status: 'ACTIVE', sortOrder: items.length + 1, price: 0 }); setModalOpen(true) }
  const openEdit = (item: AdditionalService) => { setEditing(item); form.setFieldsValue(item); setModalOpen(true) }
  const submit = async (values: any) => {
    const payload = { ...values, code: String(values.code).trim().toUpperCase(), name: String(values.name).trim(), description: values.description?.trim() || '', price: Number(values.price || 0), sortOrder: Number(values.sortOrder || 0) }
    if (await persist(payload, editing?.id)) setModalOpen(false)
  }
  const remove = async (item: AdditionalService) => { try { await axios.delete(`/api/admin/additional-services/${item.id}`); await load(); notify({ type: ENotify.SUCCESS, message: 'Đã xóa dịch vụ bổ sung' }) } catch { notify({ type: ENotify.ERROR, message: 'Không thể xóa dịch vụ bổ sung' }) } }

  return (
    <>
      <div className="toolbar">
        <Input allowClear prefix={<SearchOutlined/>} placeholder="Tìm mã, tên dịch vụ..." value={query} onChange={(event) => setQuery(event.target.value)} style={{ maxWidth: 320 }}/>
        <Select allowClear placeholder="Tất cả trạng thái" value={status} onChange={setStatus} style={{ minWidth: 160 }} options={[{ value: 'ACTIVE', label: 'Hoạt động' }, { value: 'INACTIVE', label: 'Tạm dừng' }]}/>
        <Button type="primary" icon={<PlusOutlined/>} disabled={!canCreate} onClick={openCreate}>Thêm dịch vụ</Button>
      </div>
      <section className="panel table-panel">
        <Table
          rowKey="id" loading={loading} dataSource={filtered} pagination={{ pageSize: 10, showTotal: (total) => `Tổng cộng ${total} dịch vụ` }} columns={[
            { title: 'STT', width: 70, render: (_: unknown, __: AdditionalService, index: number) => index + 1 },
            { title: 'Mã', dataIndex: 'code', width: 140, render: (value: string) => <Tag color="gold">{value}</Tag> },
            { title: 'Tên dịch vụ', dataIndex: 'name', sorter: (a: AdditionalService, b: AdditionalService) => a.name.localeCompare(b.name) },
            { title: 'Mô tả', dataIndex: 'description', ellipsis: true },
            { title: 'Giá', dataIndex: 'price', width: 150, render: (value: number) => `${Number(value || 0).toLocaleString('vi-VN')}đ` },
            { title: 'Thứ tự', dataIndex: 'sortOrder', width: 90 },
            { title: 'Trạng thái', dataIndex: 'status', width: 130, render: (value: string) => <Tag color={value === 'ACTIVE' ? 'green' : 'default'}>{value === 'ACTIVE' ? 'Hoạt động' : 'Tạm dừng'}</Tag> },
            { title: 'Thao tác', width: 130, render: (_: unknown, item: AdditionalService) => <Space><Button type="text" icon={<EditOutlined/>} disabled={!canUpdate} onClick={() => openEdit(item)}/><Popconfirm title="Xóa dịch vụ này?" okText="Xóa" cancelText="Hủy" onConfirm={() => remove(item)}><Button type="text" danger icon={<DeleteOutlined/>} disabled={!canDelete}/></Popconfirm></Space> }
          ]}
        />
      </section>
      <Modal open={modalOpen} title={editing ? 'Chỉnh sửa dịch vụ bổ sung' : 'Thêm dịch vụ bổ sung'} onCancel={() => setModalOpen(false)} footer={null} width={600}>
        <Form form={form} layout="vertical" onFinish={submit}>
          <Form.Item name="code" label="Mã dịch vụ" rules={[{ required: true, message: 'Nhập mã dịch vụ' }]}><Input placeholder="VD: SHUTTLE" style={{ textTransform: 'uppercase' }}/></Form.Item>
          <Form.Item name="name" label="Tên dịch vụ" rules={[{ required: true, message: 'Nhập tên dịch vụ' }]}><Input placeholder="VD: Đưa đón sân bay khứ hồi"/></Form.Item>
          <Form.Item name="description" label="Mô tả"><Input.TextArea rows={3} placeholder="Mô tả ngắn hiển thị cho khách"/></Form.Item>
          <Space style={{ display: 'flex' }} align="start"><Form.Item name="price" label="Giá (VNĐ)" rules={[{ required: true, message: 'Nhập giá dịch vụ' }]}><InputNumber min={0} style={{ width: 240 }}/></Form.Item><Form.Item name="sortOrder" label="Thứ tự hiển thị"><InputNumber min={0} style={{ width: 180 }}/></Form.Item></Space>
          <Form.Item name="status" label="Trạng thái"><Select options={[{ value: 'ACTIVE', label: 'Hoạt động' }, { value: 'INACTIVE', label: 'Tạm dừng' }]}/></Form.Item>
          <Form.Item style={{ textAlign: 'right', marginBottom: 0 }}><Space><Button onClick={() => setModalOpen(false)}>Hủy</Button><Button type="primary" htmlType="submit" loading={saving} icon={<SaveOutlined/>}>{editing ? 'Lưu thay đổi' : 'Tạo dịch vụ'}</Button></Space></Form.Item>
        </Form>
      </Modal>
    </>
  )
}
