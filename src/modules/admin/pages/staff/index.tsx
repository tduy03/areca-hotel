import { FC, useCallback, useEffect, useMemo, useState } from 'react'
import axios from 'axios'
import {
  Avatar,
  Button,
  Empty,
  Popconfirm,
  Select,
  Space,
  Spin,
  Tag,
  Tooltip
} from 'antd'
import {
  ApartmentOutlined,
  IdcardOutlined,
  MinusCircleOutlined,
  ReloadOutlined,
  TeamOutlined,
  UnorderedListOutlined,
  UserOutlined
} from '@ant-design/icons'
import { notify } from 'src/utils/notify.util'
import { ENotify } from 'src/constants/enum'
import { audit } from '../../utils/audit'
import { IUser, IUserUpdateRequest } from '../users/types/user.types'
import { UserApi } from '../users/api/user.api'

interface IDepartment {
  id: number
  code: string
  name: string
  managerName?: string | null
  workGroup?: string | null
  status: string
}

const pageSize = 100
const maxPages = 10

const fetchAllUsers = async (departmentId?: number): Promise<IUser[]> => {
  const result: IUser[] = []
  for (let page = 1; page <= maxPages; page += 1) {
    const response = await UserApi.getAll({
      pageNumber: page,
      pageSize,
      keyword: undefined,
      status: 1,
      departmentId
    })
    const data = response.data?.data
    const items = data?.items ?? []
    const totalCount = data?.totalCount ?? items.length
    result.push(...items)
    if (result.length >= totalCount || items.length === 0) {
      break
    }
  }
  return result
}

const StaffPage: FC = () => {
  const [departments, setDepartments] = useState<IDepartment[]>([])
  const [allUsers, setAllUsers] = useState<IUser[]>([])
  const [loading, setLoading] = useState(true)
  const [updatingId, setUpdatingId] = useState<number | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const [deptRes, userRes] = await Promise.all([
        axios.get('/api/admin/departments', { params: { pageNumber: 1, pageSize: 100 } }),
        fetchAllUsers()
      ])
      const deptData = deptRes.data?.data
      setDepartments(Array.isArray(deptData) ? deptData : deptData?.items ?? [])
      setAllUsers(userRes.filter((u) => u.status === 1))
    } catch (_error) {
      notify({ type: ENotify.ERROR, message: 'Không tải được danh sách nhân sự' })
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const grouped = useMemo(() => {
    const map = new Map<number, IUser[]>()
    const unassigned: IUser[] = []
    for (const user of allUsers) {
      if (user.departmentId != null) {
        const list = map.get(user.departmentId) ?? []
        list.push(user)
        map.set(user.departmentId, list)
      } else {
        unassigned.push(user)
      }
    }
    return { map, unassigned }
  }, [allUsers])

  const assignDepartment = async (user: IUser, departmentId: number | null) => {
    setUpdatingId(user.id)
    try {
      const payload: IUserUpdateRequest = departmentId == null
        ? { clearDepartment: true }
        : { departmentId }
      const response = await UserApi.update(user.id, payload)
      const deptName = departmentId == null
        ? 'Chưa phân ban'
        : departments.find((d) => d.id === departmentId)?.name ?? ''
      notify({ type: ENotify.SUCCESS, message: response.data?.message || `Đã chuyển ${user.fullName || user.userName} sang "${deptName}"` })
      audit('Phân nhân sự', 'Phân bổ phòng ban', `${user.fullName || user.userName} → ${deptName}`)
      load()
    } catch (error: any) {
      notify({ type: ENotify.ERROR, message: error?.response?.data?.message || 'Phân bổ không thành công' })
    } finally {
      setUpdatingId(null)
    }
  }

  const renderMemberTable = (members: IUser[], fixedDepartmentId?: number) => (
    <div className="staff-table-wrap">
      {members.length === 0
        ? (
          <Empty
            description="Chưa có nhân sự"
            image={Empty.PRESENTED_IMAGE_SIMPLE}
            style={{ margin: '12px 0' }}
          />
          )
        : (
          <table className="staff-table">
            <thead>
              <tr>
                <th>Nhân sự</th>
                <th style={{ width: 170 }}>Số điện thoại</th>
                <th style={{ width: 220 }}>Vai trò</th>
                <th style={{ width: 200 }}>Phòng ban</th>
                <th style={{ width: 120 }}/>
              </tr>
            </thead>
            <tbody>
              {members.map((user) => {
                const isUpdating = updatingId === user.id
                return (
                  <tr key={user.id}>
                    <td>
                      <Space>
                        <Avatar
                          size={34}
                          icon={<UserOutlined/>}
                          style={{ background: '#1890ff' }}
                        >
                          {(user.fullName || user.userName).charAt(0).toUpperCase()}
                        </Avatar>
                        <div style={{ lineHeight: 1.25 }}>
                          <div style={{ fontWeight: 600, color: '#1f2937' }}>
                            {user.fullName || '—'}
                          </div>
                          <div style={{ fontSize: 12, color: '#8c8c8c' }}>
                            @{user.userName}
                          </div>
                        </div>
                      </Space>
                    </td>
                    <td>{user.phone || '—'}</td>
                    <td>
                      <Space wrap size={[0, 4]}>
                        {user.roles?.length
                          ? user.roles.map((role) => (
                            <Tag color={role.code === 'SUPER_ADMIN' ? 'gold' : 'blue'} key={role.id}>
                              {role.name || role.code}
                            </Tag>
                          ))
                          : '—'}
                      </Space>
                    </td>
                    <td>
                      <Select
                        size="small"
                        style={{ width: 180 }}
                        placeholder="Chọn phòng ban"
                        value={fixedDepartmentId ?? user.departmentId ?? undefined}
                        loading={isUpdating}
                        disabled={isUpdating}
                        onChange={(val) => assignDepartment(user, val ?? null)}
                        options={departments.map((d) => ({ label: d.name, value: d.id }))}
                      />
                    </td>
                    <td align="right">
                      {fixedDepartmentId != null && (
                        <Popconfirm
                          title="Bỏ phân ban cho nhân sự này?"
                          okText="Đồng ý"
                          cancelText="Hủy"
                          onConfirm={() => assignDepartment(user, null)}
                        >
                          <Tooltip title="Bỏ phân ban">
                            <Button
                              size="small"
                              shape="circle"
                              icon={<MinusCircleOutlined/>}
                              loading={isUpdating}
                              disabled={isUpdating}
                            />
                          </Tooltip>
                        </Popconfirm>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
          )}
    </div>
  )

  const activeDepartments = departments.filter((d) => d.status === 'ACTIVE')
  const totalStaff = allUsers.length
  const unassignedCount = grouped.unassigned.length

  const scrollToSection = (id: number) => {
    document.getElementById(`staff-dept-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <>
      <div className="page-heading">
        <div>
          <h1>Phân nhân sự</h1>
          <p>Quản lý và phân bổ nhân sự vào từng phòng ban, bộ phận của khách sạn.</p>
        </div>
        <div className="page-heading-stats">
          <span className="resort-badge-pill">
            Tổng nhân sự: <strong>{totalStaff}</strong>
          </span>
          <span className="resort-badge-pill">
            Phòng ban: <strong>{activeDepartments.length}</strong>
          </span>
          <span className="resort-badge-pill">
            Chưa phân ban: <strong>{unassignedCount}</strong>
          </span>
          <Button icon={<ReloadOutlined/>} onClick={() => load()} loading={loading}>
            Làm mới
          </Button>
        </div>
      </div>

      {activeDepartments.length > 0 && (
        <div className="staff-summary-grid">
          {activeDepartments.map((dept) => {
            const count = (grouped.map.get(dept.id) ?? []).length
            return (
              <button
                key={dept.id}
                type="button"
                className="staff-summary-card"
                onClick={() => scrollToSection(dept.id)}
              >
                <div className="staff-summary-icon"><ApartmentOutlined/></div>
                <div className="staff-summary-body">
                  <div className="staff-summary-name">{dept.name}</div>
                  <div className="staff-summary-meta">{dept.workGroup || dept.code}</div>
                </div>
                <div className="staff-summary-count">{count}</div>
              </button>
            )
          })}
        </div>
      )}

      <div className="staff-sections">
        <section className="panel staff-section" id="staff-unassigned">
          <div className="staff-section-head">
            <div>
              <h3><UnorderedListOutlined/> Chưa phân ban</h3>
              <span className="staff-section-sub">Nhân sự chưa thuộc phòng ban nào</span>
            </div>
            <Tag color="orange">{unassignedCount} người</Tag>
          </div>
          {renderMemberTable(grouped.unassigned)}
        </section>

        {activeDepartments.map((dept) => (
          <section className="panel staff-section" id={`staff-dept-${dept.id}`} key={dept.id}>
            <div className="staff-section-head">
              <div>
                <h3><ApartmentOutlined/> {dept.name}</h3>
                <span className="staff-section-sub">
                  {dept.managerName ? `Quản lý: ${dept.managerName}` : dept.workGroup || dept.code}
                </span>
              </div>
              <Space>
                <Tag color="blue">
                  <TeamOutlined/> {(grouped.map.get(dept.id) ?? []).length} người
                </Tag>
                <Tag><IdcardOutlined/> {dept.code}</Tag>
              </Space>
            </div>
            {renderMemberTable(grouped.map.get(dept.id) ?? [], dept.id)}
          </section>
        ))}

        {loading && (
          <div style={{ textAlign: 'center', padding: 40 }}>
            <Spin size="large"/>
          </div>
        )}

        {!loading && totalStaff === 0 && (
          <Empty description="Chưa có nhân sự nào trong hệ thống" style={{ padding: 40 }}/>
        )}
      </div>
    </>
  )
}

export default StaffPage
