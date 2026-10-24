import { FC, useCallback, useEffect, useState } from 'react'
import axios from 'axios'
import {
  Button,
  Col,
  Form,
  Input,
  Modal,
  Popconfirm,
  Radio,
  Row,
  Select,
  Space,
  Table,
  Tag,
  Upload,
  type TablePaginationConfig,
  type UploadProps
} from 'antd'
import {
  PlusOutlined,
  SearchOutlined,
  TeamOutlined,
  UploadOutlined
} from '@ant-design/icons'
import type { ColumnsType } from 'antd/es/table'
import { useSelector } from 'react-redux'
import { getProfile } from 'src/store/selectors'
import { IDataResponse } from 'src/interfaces'
import { notify } from 'src/utils/notify.util'
import { ENotify } from 'src/constants/enum'
import { audit } from '../../utils/audit'

interface IDepartment {
  id: number
  code: string
  name: string
  managerName?: string | null
  workGroup?: string | null
  imageUrl?: string | null
  description?: string | null
  status: string
  sortOrder: number
  userCount: number
}

const statusMeta: Record<string, { text: string; color: string }> = {
  ACTIVE: { text: 'Hoạt động', color: 'green' },
  INACTIVE: { text: 'Ngưng', color: 'red' }
}

const STATUS_OPTIONS = [
  { label: 'Hoạt động', value: 'ACTIVE' },
  { label: 'Ngưng', value: 'INACTIVE' }
]

// Tự sinh mã phòng ban từ tên (backend yêu cầu code duy nhất, không hiển thị trên UI)
const deriveCode = (name: string) => {
  const slug = String(name || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .toUpperCase()
    .slice(0, 50)

  return slug || 'PHONG_BAN'
}

const DepartmentsPage: FC = () => {
  const profile = useSelector(getProfile)
  const permissions = profile?.permissions || []
  const isSuperAdmin = profile?.roles?.some(role => role.code === 'SUPER_ADMIN')
  const can = (permission: string) => Boolean(isSuperAdmin || permissions.includes(permission))

  const [items, setItems] = useState<IDepartment[]>([])
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [pagination, setPagination] = useState({ current: 1, pageSize: 10, total: 0 })
  const [keyword, setKeyword] = useState('')
  const [debouncedKeyword, setDebouncedKeyword] = useState('')
  const [status, setStatus] = useState<string | undefined>(undefined)
  const [editing, setEditing] = useState<IDepartment | null>(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [form] = Form.useForm()
  const imageUrl = Form.useWatch('imageUrl', form)
  const [managerOptions, setManagerOptions] = useState<{ label: string; value: string }[]>([])

  // Danh sách nhân sự để chọn người quản lý phòng ban
  useEffect(() => {
    const loadUsers = async () => {
      try {
        const res = await axios.get<IDataResponse<any>>('/api/admin/user', {
          params: { pageNumber: 1, pageSize: 100, status: 1 }
        })
        const items = res.data?.data?.items || []
        setManagerOptions(
          items
            .filter((u: any) => u.fullName)
            .map((u: any) => ({
              label: `${u.fullName}${u.departmentName ? ` (${u.departmentName})` : ''}`,
              value: u.fullName
            }))
        )
      } catch {
        // Không có quyền xem danh sách người dùng — bỏ qua, vẫn dùng được các chức năng khác
      }
    }
    loadUsers()
  }, [])

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedKeyword(keyword)
      setPagination((p) => ({ ...p, current: 1 }))
    }, 300)
    return () => clearTimeout(handler)
  }, [keyword])

  const load = useCallback(async (page = pagination.current, pageSize = pagination.pageSize) => {
    setLoading(true)
    try {
      const res = await axios.get<IDataResponse<any>>('/api/admin/departments', {
        params: {
          pageNumber: page,
          pageSize,
          keyword: debouncedKeyword || undefined,
          status: status || undefined
        }
      })
      const data = res.data?.data
      setItems(data?.items || data || [])
      const totalCount = data?.totalCount ?? data?.total ?? data?.items?.length ?? 0
      setPagination((p) => ({ ...p, current: page, pageSize, total: totalCount }))
    } catch {
      notify({ type: ENotify.ERROR, message: 'Không tải được danh sách phòng ban' })
    } finally {
      setLoading(false)
    }
  }, [pagination.current, pagination.pageSize, debouncedKeyword, status])

  useEffect(() => { load() }, [load])

  const openCreate = () => {
    setEditing(null)
    form.resetFields()
    setModalOpen(true)
  }

  const openEdit = (item: IDepartment) => {
    setEditing(item)
    form.setFieldsValue({
      name: item.name,
      managerName: item.managerName,
      workGroup: item.workGroup,
      imageUrl: item.imageUrl,
      description: item.description,
      status: item.status
    })
    setModalOpen(true)
  }

  const save = async () => {
    const values = await form.validateFields()
    setSaving(true)
    try {
      const payload: Record<string, unknown> = {
        name: values.name,
        managerName: values.managerName,
        workGroup: values.workGroup,
        imageUrl: values.imageUrl,
        description: values.description,
        status: values.status ?? 'ACTIVE'
      }
      if (editing) {
        await axios.put(`/api/admin/departments/${editing.id}`, payload)
        audit('Phòng ban', 'Cập nhật phòng ban', values.name)
      } else {
        payload.code = deriveCode(values.name)
        payload.sortOrder = 0
        await axios.post('/api/admin/departments', payload)
        audit('Phòng ban', 'Tạo phòng ban', values.name)
      }
      notify({ type: ENotify.SUCCESS, message: 'Đã lưu phòng ban' })
      setModalOpen(false)
      load(pagination.current)
    } catch (error: any) {
      notify({ type: ENotify.ERROR, message: error?.response?.data?.message || 'Lưu không thành công' })
    } finally {
      setSaving(false)
    }
  }

  const remove = async (item: IDepartment) => {
    try {
      await axios.delete(`/api/admin/departments/${item.id}`)
      notify({ type: ENotify.SUCCESS, message: `Đã xóa phòng ban "${item.name}"` })
      audit('Phòng ban', 'Xóa phòng ban', item.name)
      load(1)
    } catch (error: any) {
      notify({ type: ENotify.ERROR, message: error?.response?.data?.message || 'Xóa không thành công' })
    }
  }

  const handleTableChange = (pg: TablePaginationConfig) => {
    load(pg.current || 1, pg.pageSize || 10)
  }

  const uploadProps: UploadProps = {
    name: 'file',
    showUploadList: false,
    customRequest: ({ file, onSuccess, onError }) => {
      const data = new FormData()
      data.append('file', file as File)
      axios
        .post('/api/admin/upload/image?folder=departments', data, { headers: { 'Content-Type': 'multipart/form-data' } })
        .then((res) => {
          form.setFieldValue('imageUrl', res.data?.data as string)
          onSuccess?.(res.data)
        })
        .catch((e) => onError?.(e as Error))
    }
  }

  const columns: ColumnsType<IDepartment> = [
    {
      title: 'STT',
      key: 'index',
      width: 48,
      align: 'center',
      render: (_, __, index) => (
        <span style={{ fontSize: 12, color: '#8c8c8c' }}>
          {(pagination.current - 1) * pagination.pageSize + index + 1}
        </span>
      )
    },
    {
      title: 'Phòng ban',
      dataIndex: 'name',
      render: (v: string, r) => (
        <Space>
          {r.imageUrl
            ? (
              <img src={r.imageUrl} alt={v} style={{ width: 34, height: 34, borderRadius: 6, objectFit: 'cover' }}/>
              )
            : null}
          <strong style={{ color: '#173D2D' }}>{v}</strong>
        </Space>
      )
    },
    { title: 'Người quản lý', dataIndex: 'managerName', width: 170, render: (v: string) => (v ? <Tag color="purple">{v}</Tag> : '—') },
    { title: 'Nhóm công việc', dataIndex: 'workGroup', width: 170, render: (v: string) => v || '—' },
    {
      title: 'Nhân sự',
      dataIndex: 'userCount',
      width: 110,
      align: 'center',
      render: (v: number) => (
        <Tag icon={<TeamOutlined/>} color={v > 0 ? 'blue' : 'default'}>
          {v || 0} nhân sự
        </Tag>
      )
    },
    {
      title: 'Trạng thái',
      dataIndex: 'status',
      width: 120,
      render: (v: string) => <Tag color={statusMeta[v]?.color}>{statusMeta[v]?.text ?? v}</Tag>
    },
    {
      title: '',
      key: 'actions',
      width: 150,
      align: 'center',
      render: (_, r) => (
        <Space>
          <Button size="small" disabled={!can('DEPARTMENTS_UPDATE')} onClick={() => openEdit(r)}>Sửa</Button>
          <Popconfirm title={`Xóa phòng ban "${r.name}"?`} onConfirm={() => remove(r)}>
            <Button size="small" danger disabled={!can('DEPARTMENTS_DELETE')}>Xóa</Button>
          </Popconfirm>
        </Space>
      )
    }
  ]

  return (
    <>
      <div className="page-heading">
        <div>
          <h1>Quản lý phòng ban</h1>
          <p>Quản lý các phòng ban, bộ phận hoạt động và phân công quản lý trong khách sạn.</p>
        </div>
        <div className="page-heading-stats">
          <span className="resort-badge-pill">
            Tổng phòng ban: <strong>{pagination.total}</strong>
          </span>
        </div>
      </div>

      <div className="toolbar">
        <Input
          placeholder="Tìm kiếm tên phòng ban, người quản lý..."
          prefix={<SearchOutlined/>}
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          allowClear
          style={{ maxWidth: 320 }}
        />
        <Select
          placeholder="Tất cả trạng thái"
          allowClear
          value={status}
          onChange={setStatus}
          style={{ minWidth: 160 }}
          options={STATUS_OPTIONS}
        />
        {(keyword || status) && (
          <Button
            onClick={() => {
              setKeyword('')
              setDebouncedKeyword('')
              setStatus(undefined)
              setPagination((p) => ({ ...p, current: 1 }))
            }}
          >
            Đặt lại bộ lọc
          </Button>
        )}
        <Button
          type="primary"
          icon={<PlusOutlined/>}
          disabled={!can('DEPARTMENTS_CREATE')}
          onClick={openCreate}
        >
          Thêm phòng ban
        </Button>
      </div>

      <section className="panel table-panel">
        <Table
          rowKey="id"
          loading={loading}
          columns={columns}
          dataSource={items}
          pagination={{
            current: pagination.current,
            pageSize: pagination.pageSize,
            total: pagination.total,
            showSizeChanger: true,
            pageSizeOptions: ['10', '20', '50', '100'],
            showTotal: (count) => `Tổng cộng ${count} phòng ban`
          }}
          onChange={handleTableChange}
          scroll={{ x: 900 }}
        />
      </section>

      <Modal
        open={modalOpen}
        title={editing ? 'Sửa phòng ban' : 'Thêm phòng ban'}
        okText="Lưu"
        cancelText="Hủy"
        confirmLoading={saving}
        onOk={() => save()}
        onCancel={() => setModalOpen(false)}
        width={640}
      >
        <Form form={form} layout="vertical" initialValues={{ status: 'ACTIVE' }}>
          <Row gutter={16}>
            <Col xs={24} md={12}>
              <Form.Item label="Tên phòng ban" name="name" rules={[{ required: true, message: 'Nhập tên phòng ban' }]}>
                <Input placeholder="VD: Lễ tân"/>
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item
                label="Người quản lý"
                name="managerName"
                extra="Chọn từ danh sách nhân sự đang hoạt động"
              >
                <Select
                  allowClear
                  showSearch
                  placeholder="Chọn người quản lý"
                  options={managerOptions}
                  filterOption={(input, option) =>
                    String(option?.label ?? '').toLowerCase().includes(input.toLowerCase())}
                  notFoundContent="Chưa có dữ liệu nhân sự"
                />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item label="Nhóm công việc" name="workGroup">
                <Input placeholder="vd: Lễ tân / Buồng phòng / Nhà hàng"/>
              </Form.Item>
            </Col>
          </Row>
          <Form.Item label="Ảnh phòng ban" name="imageUrl">
            <Space>
              <Upload {...uploadProps}>
                <Button icon={<UploadOutlined/>}>Tải ảnh</Button>
              </Upload>
              {imageUrl && (
                <img src={imageUrl} alt="phòng ban" style={{ width: 40, height: 40, borderRadius: 6, objectFit: 'cover' }}/>
              )}
            </Space>
          </Form.Item>
          <Form.Item label="Mô tả" name="description">
            <Input.TextArea rows={3} placeholder="Mô tả chức năng, nhiệm vụ của phòng ban"/>
          </Form.Item>
          <Space wrap>
            <Form.Item label="Trạng thái" name="status">
              <Radio.Group>
                <Radio value="ACTIVE">Hoạt động</Radio>
                <Radio value="INACTIVE">Ngưng</Radio>
              </Radio.Group>
            </Form.Item>
          </Space>
        </Form>
      </Modal>
    </>
  )
}

export default DepartmentsPage
