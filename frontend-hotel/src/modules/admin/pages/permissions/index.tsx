import { useEffect, useMemo, useState } from 'react'
import { DeleteOutlined, EditOutlined, PlusOutlined, SaveOutlined, TeamOutlined } from '@ant-design/icons'
import { Button, Checkbox, Form, Input, Modal, Popconfirm, Spin, Table } from 'antd'
import { notify } from 'src/utils/notify.util'
import { ENotify } from 'src/constants/enum'
import axios from 'axios'
import { useSelector } from 'react-redux'
import { getProfile } from 'src/store/selectors'
import { hasPermission } from '../../constants/permissions'
import { audit } from '../../utils/audit'

type Role = { id: number; name: string; code: string; description?: string }
type Permission = { id: number; code: string; name: string }
type Group = { id: number; code: string; name: string; permissions: Permission[] }
type Matrix = { roles: Role[]; groups: Group[]; permissionIdsByRole: Record<number, number[]> }

const Permissions = () => {
  const [matrix, setMatrix] = useState<Matrix | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [roleModal, setRoleModal] = useState(false)
  const [editingRole, setEditingRole] = useState<Role | null>(null)
  const [selectedGroupId, setSelectedGroupId] = useState<number | null>(null)
  const [form] = Form.useForm<Role>()
  const profile = useSelector(getProfile)
  const can = (permission: string) => hasPermission(profile, permission)

  const load = async () => {
    setLoading(true)
    try {
      setMatrix((await axios.get('/api/admin/role/permissions')).data)
    } catch (_error) {
      setMatrix(null)
    } finally {
      setLoading(false)
    }
  }
  useEffect(() => { load() }, [])

  useEffect(() => {
    if (matrix?.groups.length && selectedGroupId === null) {
      setSelectedGroupId(matrix.groups[0].id)
    }
  }, [matrix, selectedGroupId])

  const selected = useMemo(() => matrix?.permissionIdsByRole || {}, [matrix])
  const togglePermission = (roleId: number, permissionId: number, checked: boolean) => {
    if (!matrix) return
    setMatrix({
      ...matrix,
      permissionIdsByRole: {
        ...matrix.permissionIdsByRole,
        [roleId]: checked ? [...(selected[roleId] || []), permissionId] : (selected[roleId] || []).filter(id => id !== permissionId)
      }
    })
  }
  const savePermissions = async () => {
    if (!matrix) return
    setSaving(true)
    try {
      await Promise.all(matrix.roles.map(role => axios.put(`/api/admin/role/${role.id}/permissions`, { permissionIds: selected[role.id] || [] })))
      notify({ type: ENotify.SUCCESS, message: 'Đã lưu phân quyền' })
      audit('Phân quyền', 'Cập nhật phân quyền', matrix.roles.map(r => r.name).join(', '))
      await load()
    } catch (error: any) { notify({ type: ENotify.ERROR, message: error?.response?.data?.message || 'Lưu phân quyền thất bại' }) } finally { setSaving(false) }
  }
  const openRole = (role?: Role) => { setEditingRole(role || null); form.setFieldsValue(role || { name: '', code: '', description: '' }); setRoleModal(true) }
  const saveRole = async () => {
    const value = await form.validateFields()
    try {
      editingRole ? await axios.put(`/api/admin/role/${editingRole.id}`, value) : await axios.post('/api/admin/role', value)
      notify({ type: ENotify.SUCCESS, message: editingRole ? 'Đã cập nhật role' : 'Đã tạo role' })
      audit('Phân quyền', editingRole ? 'Cập nhật role' : 'Tạo role', value.name || value.code)
      setRoleModal(false); await load()
    } catch (error: any) { notify({ type: ENotify.ERROR, message: error?.response?.data?.message || 'Không lưu được role' }) }
  }
  const deleteRole = async (role: Role) => {
    try { await axios.delete(`/api/admin/role/${role.id}`); notify({ type: ENotify.SUCCESS, message: 'Đã xóa role' }); audit('Phân quyền', 'Xóa role', role.name || role.code); await load() } catch (error: any) { notify({ type: ENotify.ERROR, message: error?.response?.data?.message || 'Không thể xóa vai trò đã gắn với người dùng' }) }
  }
  if (loading) return <div className="permission-loading"><Spin/></div>
  if (!matrix) return null
  const selectedGroup = matrix.groups.find(group => group.id === selectedGroupId) || matrix.groups[0]
  const rows = selectedGroup.permissions

  return (
    <>
      <div className="page-heading permission-heading">
        <div>
          <h1>Phân quyền vai trò & Chức năng</h1>
          <p>Cấu hình ma trận quyền hạn cho từng chức danh nhân sự tại Areca Resort & Spa.</p>
        </div>
        <div className="page-heading-actions">
          <Button type="primary" icon={<PlusOutlined/>} disabled={!can('ROLES_CREATE')} onClick={() => openRole()}>
            Thêm vai trò mới
          </Button>
        </div>
      </div>
      <div className="permission-layout">
        <aside className="panel permission-groups">
          <div className="permission-groups__heading">
            <TeamOutlined/>
            <h3>Nhóm chức năng</h3>
          </div>
          {matrix.groups.map((group, index) => (
            <button
              className={group.id === selectedGroup.id ? 'is-active' : ''}
              key={group.id}
              onClick={() => setSelectedGroupId(group.id)}
            >
              <span>{index + 1}.</span>
              {group.name}
              <small>{group.permissions.length} quyền</small>
            </button>
          ))}
        </aside>
        <section className="panel permission-table">
          <Table
            rowKey="id"
            pagination={false}
            dataSource={rows}
            columns={[
              {
                title: 'CHỨC NĂNG',
                dataIndex: 'name',
                width: 270,
                render: (value: string) => <span className="permission-name">{value}</span>
              },
              ...matrix.roles.map(role => ({
                title: (
                  <div className="permission-role-heading">
                    <strong>{role.name}</strong>
                    <small>{role.code}</small>
                    <span>
                      <Button type="text" icon={<EditOutlined/>} disabled={!can('ROLES_UPDATE')} aria-label={`Sửa ${role.name}`} onClick={() => openRole(role)}/>
                      <Popconfirm title={`Xóa role ${role.name}?`} description="Role đang được gán cho người dùng sẽ không thể xóa." onConfirm={() => deleteRole(role)}>
                        <Button danger type="text" icon={<DeleteOutlined/>} disabled={!can('ROLES_DELETE')} aria-label={`Xóa ${role.name}`}/>
                      </Popconfirm>
                    </span>
                  </div>
                ),
                align: 'center' as const,
                render: (_: unknown, row: Permission) => (
                  <Checkbox
                    checked={role.code === 'SUPER_ADMIN' || (selected[role.id] || []).includes(row.id)}
                    disabled={role.code === 'SUPER_ADMIN' || !can('ROLES_ASSIGN_PERMISSIONS')}
                    onChange={e => togglePermission(role.id, row.id, e.target.checked)}
                  />
                )
              }))
            ]}
          />
          <div className="permission-table__footer">
            <span>{selectedGroup.name}</span>
            <Button type="primary" icon={<SaveOutlined/>} loading={saving} disabled={!can('ROLES_ASSIGN_PERMISSIONS')} onClick={savePermissions}>
              Lưu thay đổi
            </Button>
          </div>
        </section>
      </div>
      <Modal title={editingRole ? 'Chỉnh sửa vai trò' : 'Thêm vai trò (Role)'} open={roleModal} onCancel={() => setRoleModal(false)} onOk={saveRole} okText="Lưu" cancelText="Hủy" okButtonProps={{ disabled: editingRole ? !can('ROLES_UPDATE') : !can('ROLES_CREATE') }}><Form form={form} layout="vertical"><Form.Item name="name" label="Tên role" rules={[{ required: true, message: 'Nhập tên role' }]}><Input/></Form.Item><Form.Item name="code" label="Mã role" rules={[{ required: true, message: 'Nhập mã role' }]}><Input placeholder="VD: CONTENT_EDITOR"/></Form.Item><Form.Item name="description" label="Mô tả"><Input.TextArea rows={3}/></Form.Item></Form></Modal>
    </>
  )
}
export default Permissions
