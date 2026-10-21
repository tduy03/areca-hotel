import { FC, useCallback, useEffect, useState } from 'react'
import {
  AlertOutlined,
  ApartmentOutlined,
  BookOutlined,
  CalendarOutlined,
  ClockCircleOutlined,
  ContactsOutlined,
  CrownOutlined,
  DollarCircleOutlined,
  FileTextOutlined,
  GlobalOutlined,
  HomeOutlined,
  IdcardOutlined,
  RiseOutlined,
  SafetyCertificateOutlined,
  UserOutlined
} from '@ant-design/icons'
import { Button, Col, Progress, Row, Tag, Card } from 'antd'
import axios from 'axios'
import { useSelector } from 'react-redux'
import { useHistory } from 'react-router-dom'
import { getProfile } from 'src/store/selectors'
import { RoomApi } from '../rooms/api/room.api'
import { IRoom } from '../rooms/types/room.types'

const Dashboard: FC = () => {
  const profile = useSelector(getProfile)
  const history = useHistory()
  const displayName = profile?.fullName || profile?.name || profile?.userName || 'Quản trị viên'

  const [rooms, setRooms] = useState<IRoom[]>([])
  const [roomsTotal, setRoomsTotal] = useState(0)
  const [bookingTotal, setBookingTotal] = useState(0)
  const [staffTotal, setStaffTotal] = useState(0)
  const [departmentTotal, setDepartmentTotal] = useState(0)
  const [loadingStats, setLoadingStats] = useState(true)

  const loadStats = useCallback(async () => {
    setLoadingStats(true)
    try {
      const [roomRes, bookingRes, userRes, deptRes] = await Promise.all([
        RoomApi.getAll({ pageNumber: 1, pageSize: 100 }),
        axios.get('/api/admin/bookings', { params: { pageNumber: 1, pageSize: 1 } }),
        axios.get('/api/admin/user', { params: { pageNumber: 1, pageSize: 1 } }),
        axios.get('/api/admin/departments', { params: { pageNumber: 1, pageSize: 1 } })
      ])

      const roomData = roomRes.data?.data
      const roomsPage = Array.isArray(roomData) ? roomData : roomData?.items ?? []
      setRooms(roomsPage)
      setRoomsTotal(Array.isArray(roomData) ? roomsPage.length : roomData?.totalCount ?? roomsPage.length)

      const bookingPaged = bookingRes.data?.data
      setBookingTotal(Array.isArray(bookingPaged) ? bookingPaged.length : bookingPaged?.totalCount ?? 0)

      const userPaged = userRes.data?.data
      setStaffTotal(Array.isArray(userPaged) ? userPaged.length : userPaged?.totalCount ?? 0)

      const deptData = deptRes.data?.data
      setDepartmentTotal(Array.isArray(deptData) ? deptData.length : deptData?.totalCount ?? 0)
    } catch (_error) {
      // Giữ số 0 khi không tải được — không làm vỡ dashboard
    } finally {
      setLoadingStats(false)
    }
  }, [])

  useEffect(() => {
    loadStats()
  }, [loadStats])

  const currentDateStr = new Date().toLocaleDateString('vi-VN', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })

  const occupied = rooms.filter((r) => r.status === 'OCCUPIED').length
  const available = rooms.filter((r) => r.status === 'AVAILABLE').length
  const reserved = rooms.filter((r) => r.status === 'RESERVED').length
  const maintenance = rooms.filter((r) => r.status === 'MAINTENANCE' || r.status === 'BLOCKED').length
  const occupancyPercent = roomsTotal > 0 ? Math.round((occupied / roomsTotal) * 100) : 0

  const byRoomType = useRoomTypeBreakdown(rooms)
  const roomCategories = byRoomType.map((group) => ({
    name: group.name,
    occupied: group.occupied,
    total: group.total,
    rate: `${group.rooms.length} phòng`,
    color: group.color
  }))

  const kpiStats = [
    {
      title: 'CÔNG SUẤT BUỒNG PHÒNG',
      value: `${occupancyPercent}%`,
      subText: `${occupied} / ${roomsTotal} phòng đang phục vụ`,
      trend: `Trống: ${available} • Đang ở: ${occupied}`,
      isPositive: true,
      icon: '🏨',
      color: '#1e4752',
      loading: loadingStats
    },
    {
      title: 'ĐƠN ĐẶT PHÒNG',
      value: bookingTotal.toLocaleString('vi-VN'),
      subText: `${reserved} phòng đang giữ chỗ`,
      trend: 'Theo dõi trong Quản lý Đặt Phòng',
      isPositive: true,
      icon: '📋',
      color: '#e8a700',
      loading: loadingStats
    },
    {
      title: 'NHÂN SỰ HOẠT ĐỘNG',
      value: staffTotal.toLocaleString('vi-VN') + ' Người',
      subText: `${departmentTotal} phòng ban, bộ phận`,
      trend: 'Phân bổ trong Phân Nhân Sự',
      isPositive: true,
      icon: '👥',
      color: '#722ed1',
      loading: loadingStats
    },
    {
      title: 'PHÒNG ĐANG BẢO TRÌ',
      value: maintenance + ' Phòng',
      subText: `${available} phòng sẵn sàng đón khách`,
      trend: 'Cập nhật trạng thái tại Quản lý Phòng',
      isPositive: maintenance === 0,
      icon: '🛠️',
      color: '#e76f51',
      loading: loadingStats
    }
  ]

  const quickNavItems = [
    {
      key: 'rooms',
      label: 'Quản lý Phòng',
      description: 'Sơ đồ & bảng phòng nghỉ',
      icon: <HomeOutlined/>,
      path: '/admin/rooms',
      color: '#1e4752',
      bgColor: '#e8f3f0'
    },
    {
      key: 'room-types',
      label: 'Hạng Phòng',
      description: 'Cấu hình loại phòng & tiện nghi',
      icon: <CrownOutlined/>,
      path: '/admin/room-types',
      color: '#e8a700',
      bgColor: '#fff8e1'
    },
    {
      key: 'bookings',
      label: 'Quản Lý Đặt Phòng',
      description: 'Xử lý booking, check-in/out',
      icon: <BookOutlined/>,
      path: '/admin/bookings',
      color: '#2a9d8f',
      bgColor: '#e6f4ef'
    },
    {
      key: 'room-calendar',
      label: 'Calendar Phòng',
      description: 'Sơ đồ & bảng trạng thái phòng',
      icon: <CalendarOutlined/>,
      path: '/admin/room-calendar',
      color: '#e76f51',
      bgColor: '#fdf2f0'
    },
    {
      key: 'room-prices',
      label: 'Bảng Giá Phòng',
      description: 'Cập nhật giá theo mùa/ngày',
      icon: <DollarCircleOutlined/>,
      path: '/admin/room-prices',
      color: '#52c41a',
      bgColor: '#f6ffed'
    },
    {
      key: 'users',
      label: 'Danh Sách Người Dùng',
      description: 'Tài khoản & trạng thái nhân viên',
      icon: <UserOutlined/>,
      path: '/admin/user',
      color: '#1890ff',
      bgColor: '#e6f7ff'
    },
    {
      key: 'staff',
      label: 'Phân Nhân Sự',
      description: 'Phân bổ nhân sự theo phòng ban',
      icon: <IdcardOutlined/>,
      path: '/admin/staff',
      color: '#722ed1',
      bgColor: '#f9f0ff'
    },
    {
      key: 'departments',
      label: 'Phòng Ban',
      description: 'Quản lý phòng ban, bộ phận',
      icon: <ApartmentOutlined/>,
      path: '/admin/departments',
      color: '#13c2c2',
      bgColor: '#e6fffb'
    },
    {
      key: 'permissions',
      label: 'Phân Quyền',
      description: 'Cấu hình vai trò & quyền truy cập',
      icon: <SafetyCertificateOutlined/>,
      path: '/admin/permission',
      color: '#fa8c16',
      bgColor: '#fff7e6'
    },
    {
      key: 'logs',
      label: 'Nhật Ký Hệ Thống',
      description: 'Theo dõi thao tác & audit trail',
      icon: <FileTextOutlined/>,
      path: '/admin/logs',
      color: '#8c8c8c',
      bgColor: '#fafafa'
    },
    {
      key: 'website-settings',
      label: 'Thông Tin Chung',
      description: 'Brand, logo & giao diện website',
      icon: <GlobalOutlined/>,
      path: '/admin/settings/general',
      color: '#2f54eb',
      bgColor: '#f0f5ff'
    },
    {
      key: 'contact-settings',
      label: 'Quản Lý Liên Hệ',
      description: 'Thông tin liên hệ & liên kết',
      icon: <ContactsOutlined/>,
      path: '/admin/settings/contact',
      color: '#eb2f96',
      bgColor: '#fff0f6'
    }
  ]

  const recentActivities = [
    {
      action: 'Cập nhật phân quyền vai trò',
      detail: 'Đã thêm quyền xem báo cáo doanh thu cho Quản lý Lễ tân',
      user: 'Super Admin',
      time: '10 phút trước',
      type: 'permission'
    },
    {
      action: 'Khởi tạo tài khoản nhân sự mới',
      detail: 'Tạo tài khoản lễ tân ca sáng cho nhân viên mới',
      user: 'Nguyễn Văn Quản Trị',
      time: '45 phút trước',
      type: 'user'
    },
    {
      action: 'Đăng nhập hệ thống thành công',
      detail: 'Xác thực bảo mật trên thiết bị quản trị nội bộ',
      user: displayName,
      time: 'Vừa xong',
      type: 'login'
    }
  ]

  return (
    <div className="dashboard-container">
      {/* 1. HERO BANNER CHÀO MỪNG */}
      <div className="dash-hero">
        <div className="dash-hero__backdrop"/>
        <div className="dash-hero__content">
          <div className="dash-hero__meta">
            <Tag color="gold" className="dash-hero__badge">
              <CrownOutlined/> ✦ CỔNG QUẢN TRỊ VẬN HÀNH ✦
            </Tag>
            <span className="dash-hero__date">
              <CalendarOutlined style={{ marginRight: 6 }}/>
              {currentDateStr}
            </span>
          </div>

          <h1 className="dash-hero__title">
            Xin chào, <span className="dash-hero__name">{displayName}</span>!
          </h1>
          <p className="dash-hero__desc">
            Chào mừng đến với Cổng Quản Trị Vận Hành Khách Sạn. Dưới đây là tình hình hoạt động
            hiện tại cùng các công cụ quản lý nhanh cho từng phân hệ.
          </p>
        </div>
      </div>

      {/* 2. CHỈ SỐ KPI CHÍNH */}
      <div className="dash-kpi-grid">
        {kpiStats.map((kpi, idx) => (
          <div key={idx} className="dash-kpi-card">
            <div className="dash-kpi-card__top">
              <span className="dash-kpi-card__label">{kpi.title}</span>
              <span className="dash-kpi-card__icon">{kpi.icon}</span>
            </div>
            <div className="dash-kpi-card__value">
              {kpi.loading ? '...' : kpi.value}
            </div>
            <div className="dash-kpi-card__sub">{kpi.subText}</div>
            <div className="dash-kpi-card__trend">
              <RiseOutlined style={{ color: kpi.isPositive ? '#52c41a' : '#ff4d4f', marginRight: 4 }}/>
              <span>{kpi.trend}</span>
            </div>
          </div>
        ))}
      </div>

      {/* 3. QUICK NAVIGATION CARDS */}
      <div className="dash-quick-nav">
        <h3 className="dash-section-title">Thao Tác Nhanh — Mọi Phân Hệ</h3>
        <Row gutter={[16, 16]}>
          {quickNavItems.map((item) => (
            <Col key={item.key} xs={12} sm={8} lg={4}>
              <Card
                className="dash-quick-nav-card"
                style={{
                  background: item.bgColor,
                  border: `1px solid ${item.color}33`,
                  borderLeft: `4px solid ${item.color}`,
                  cursor: 'pointer',
                  transition: 'transform 0.2s, box-shadow 0.2s',
                  height: '100%'
                }}
                onClick={() => history.push(item.path)}
              >
                <div
                  className="dash-quick-nav-card__icon"
                  style={{ background: item.color, color: '#fff' }}
                >
                  {item.icon}
                </div>
                <div className="dash-quick-nav-card__content">
                  <div className="dash-quick-nav-card__label" style={{ color: item.color }}>
                    {item.label}
                  </div>
                  <div className="dash-quick-nav-card__desc">{item.description}</div>
                </div>
              </Card>
            </Col>
          ))}
        </Row>
      </div>

      {/* 4. NỘI DUNG CHI TIẾT */}
      <Row gutter={[24, 24]} className="dash-details-row">
        {/* Cột trái: Tình trạng các hạng phòng */}
        <Col xs={24} lg={14}>
          <div className="dash-panel">
            <div className="dash-panel__header">
              <div>
                <h3 className="dash-panel__title">
                  <CrownOutlined style={{ color: '#e8a700', marginRight: 8 }}/>
                  Tình Trạng Buồng Phòng Thực Tế
                </h3>
                <p className="dash-panel__subtitle">
                  Tỷ lệ lấp đầy theo từng hạng phòng tính từ dữ liệu thực
                </p>
              </div>
              <Tag color="cyan">{roomsTotal} Phòng tổng cộng</Tag>
            </div>

            <div className="room-status-list">
              {roomCategories.length === 0 && !loadingStats && (
                <div style={{ padding: '20px 0', color: '#8c8c8c' }}>Chưa có dữ liệu phòng.</div>
              )}
              {roomCategories.map((cat, i) => {
                const percent = cat.total > 0 ? Math.round((cat.occupied / cat.total) * 100) : 0
                return (
                  <div key={i} className="room-status-item">
                    <div className="room-status-item__info">
                      <div className="room-status-item__left">
                        <strong className="room-status-item__name">{cat.name}</strong>
                        <span className="room-status-item__rate">{cat.rate}</span>
                      </div>
                      <div className="room-status-item__right">
                        <b>{cat.occupied} / {cat.total} phòng</b>
                        <span className="room-status-item__percent">({percent}%)</span>
                      </div>
                    </div>
                    <Progress
                      percent={percent}
                      strokeColor={{
                        '0%': '#1e4752',
                        '100%': cat.color
                      }}
                      trailColor="#f0ecdf"
                      size={['100%', 10]}
                    />
                  </div>
                )
              })}
            </div>

            <div className="room-status-footer">
              <div className="room-status-legend">
                <span><i style={{ background: '#1e4752' }}/> Đang có khách: <strong>{occupied} phòng</strong></span>
                <span><i style={{ background: '#f0ecdf' }}/> Sẵn sàng đón khách: <strong>{available} phòng</strong></span>
              </div>
              <Button
                type="link"
                style={{ padding: 0 }}
                onClick={() => history.push('/admin/rooms')}
              >
                Xem chi tiết sơ đồ phòng →
              </Button>
            </div>
          </div>
        </Col>

        {/* Cột phải: Nhật ký gần đây */}
        <Col xs={24} lg={10}>
          <div className="dash-panel">
            <div className="dash-panel__header">
              <div>
                <h3 className="dash-panel__title">
                  <ClockCircleOutlined style={{ color: '#1e4752', marginRight: 8 }}/>
                  Nhật Ký Quản Trị Gần Đây
                </h3>
                <p className="dash-panel__subtitle">
                  Lịch sử phân quyền & vận hành nội bộ
                </p>
              </div>
              <Button
                type="link"
                onClick={() => history.push('/admin/logs')}
                style={{ padding: 0 }}
              >
                Xem tất cả
              </Button>
            </div>

            <div className="dash-activity-list">
              {recentActivities.map((act, idx) => (
                <div key={idx} className="dash-activity-item">
                  <div className="dash-activity-dot"/>
                  <div className="dash-activity-content">
                    <div className="dash-activity-action">{act.action}</div>
                    <div className="dash-activity-detail">{act.detail}</div>
                    <div className="dash-activity-meta">
                      <span>Thực hiện: <strong>{act.user}</strong></span>
                      <span>• {act.time}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="dash-quick-support">
              <div className="dash-support-icon"><AlertOutlined/></div>
              <div className="dash-support-text">
                <strong>An Toàn & Bảo Mật Hệ Thống</strong>
                <p>Mọi thao tác quản trị đều được mã hóa và lưu trữ kiểm toán tự động.</p>
              </div>
            </div>
          </div>
        </Col>
      </Row>
    </div>
  )
}

const useRoomTypeBreakdown = (rooms: IRoom[]) => {
  const map = new Map<string, { name: string; color: string; rooms: IRoom[] }>()
  const palette = ['#1e4752', '#2a9d8f', '#e8a700', '#c98e00', '#e76f51', '#722ed1', '#1890ff', '#13c2c2']
  let index = 0
  for (const room of rooms) {
    const key = room.roomType?.name || 'Chưa phân hạng'
    if (!map.has(key)) {
      map.set(key, { name: key, color: palette[index % palette.length], rooms: [] })
      index += 1
    }
    map.get(key)?.rooms.push(room)
  }
  return Array.from(map.values()).map((group) => ({
    name: group.name,
    color: group.color,
    rooms: group.rooms,
    occupied: group.rooms.filter((r) => r.status === 'OCCUPIED').length,
    total: group.rooms.length
  }))
}

export default Dashboard
