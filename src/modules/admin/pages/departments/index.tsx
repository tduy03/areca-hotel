import { FC, useCallback, useEffect, useState } from 'react'
import axios from 'axios'
import {
  Button,
  Col,
  Form,
  Input,
  InputNumber,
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
  ApartmentOutlined,
  PlusOutlined,
  SearchOutlined,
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
}

const statusMeta: Record<string, { text: string; color: string }> = {
  ACTIVE: { text: 'Hoạt động', color: 'green' },
  INACTIVE: { text: 'Ngưng', color: 'red' }
}

const STATUS_OPTIONS = [
  { label: 'Hoạt động', value: 'ACTIVE' },
  { label: 'Ngưng', value: 'INACTIVE' }
]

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
      code: item.code,
      name: item.name,
      managerName: item.managerName,
      workGroup: item.workGroup,
      imageUrl: item.imageUrl,
      description: item.description,
      status: item.status,
      sortOrder: item.sortOrder
    })
    setModalOpen(true)
  }

  const save = async () => {
    const values = await form.validateFields()
    setSaving(true)
    try {
      const payload = { ...values, status: values.status ?? 'ACTIVE' }
      if (editing) {
        await axios.put(`/api/admin/departments/${editing.id}`, payload)
        audit('Phòng ban', 'Cập nhật phòng ban', payload.name)
      } else {
        await axios.post('/api/admin/departments', payload)
        audit('Phòng ban', 'Tạo phòng ban', payload.name)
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
    { title: 'Code', dataIndex: 'code', width: 120 },
    {
      title: 'Phòng ban',
      dataIndex: 'name',
      render: (v: string, r) => (
        <Space>
          {r.imageUrl
            ? (
              <img src={r.imageUrl} alt={v} style={{ width: 34, height: 34, borderRadius: 6, objectFit: 'cover' }}/>
              )
            : (
              <span
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 6,
                  background: '#eef4f6',
                  color: '#1e4752',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <ApartmentOutlined/>
              </span>
              )}
          <strong>{v}</strong>
        </Space>
      )
    },
    { title: 'Người quản lý', dataIndex: 'managerName', width: 160, render: (v: string) => v || '—' },
    { title: 'Nhóm công việc', dataIndex: 'workGroup', width: 170, render: (v: string) => v || '—' },
    {
      title: 'Thứ tự',
      dataIndex: 'sortOrder',
      width: 90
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
          placeholder="Tìm kiếm mã, tên phòng ban, quản lý..."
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
        <Form form={form} layout="vertical" initialValues={{ status: 'ACTIVE', sortOrder: 0 }}>
          <Row gutter={16}>
            <Col xs={24} md={12}>
              <Form.Item label="Mã phòng ban" name="code" rules={[{ required: true, message: 'Nhập mã phòng ban' }]}>
                <Input placeholder="VD: FRONT_OFFICE" disabled={Boolean(editing)}/>
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item label="Tên phòng ban" name="name" rules={[{ required: true, message: 'Nhập tên phòng ban' }]}>
                <Input placeholder="VD: Lễ tân"/>
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item label="Người quản lý" name="managerName">
                <Input placeholder="Tên người quản lý (vd: Nguyễn Văn A)"/>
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
            <Form.Item label="Thứ tự" name="sortOrder">
              <InputNumber min={0} style={{ width: 140 }}/>
            </Form.Item>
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
