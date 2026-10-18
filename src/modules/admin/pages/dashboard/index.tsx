import { FC } from 'react'
import {
  CalendarOutlined,
  ClockCircleOutlined,
  CrownOutlined,
  RiseOutlined
} from '@ant-design/icons'
import { Button, Col, Progress, Row, Tag } from 'antd'
import { useSelector } from 'react-redux'
import { useHistory } from 'react-router-dom'
import { getProfile } from 'src/store/selectors'

const Dashboard: FC = () => {
  const profile = useSelector(getProfile)
  const history = useHistory()
  const displayName = profile?.fullName || profile?.name || profile?.userName || 'Quản trị viên'

  const currentDateStr = new Date().toLocaleDateString('vi-VN', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })

  // Dữ liệu chỉ số KPI mẫu cho resort
  const kpiStats = [
    {
      title: 'CÔNG SUẤT BUỒNG PHÒNG',
      value: '88.5%',
      subText: '132 / 150 phòng đang phục vụ',
      trend: '+4.2% so với tuần trước',
      isPositive: true,
      icon: '🏨',
      color: '#1e4752'
    },
    {
      title: 'KHÁCH LƯU TRÚ HIỆN TẠI',
      value: '342 Khách',
      subText: 'Hôm nay: 48 check-in • 32 check-out',
      trend: '+18 khách so với hôm qua',
      isPositive: true,
      icon: '👥',
      color: '#e8a700'
    },
    {
      title: 'DOANH THU ƯỚC TÍNH (THÁNG)',
      value: '1.850.000.000 ₫',
      subText: 'Đạt 92.5% chỉ tiêu tháng này',
      trend: '+12.8% tăng trưởng',
      isPositive: true,
      icon: '💎',
      color: '#2a9d8f'
    },
    {
      title: 'ĐÁNH GIÁ TRẢI NGHIỆM 5 SAO',
      value: '4.9 / 5.0',
      subText: 'Dựa trên 1.250+ phản hồi khách hàng',
      trend: 'Đạt chuẩn 5 sao quốc tế',
      isPositive: true,
      icon: '⭐',
      color: '#e76f51'
    }
  ]

  // Trạng thái từng hạng phòng tại resort
  const roomCategories = [
    { name: 'Phòng Superior', occupied: 36, total: 40, rate: '2.500.000 ₫ / đêm', color: '#1e4752' },
    { name: 'Phòng Deluxe Hướng Núi', occupied: 43, total: 48, rate: '3.800.000 ₫ / đêm', color: '#2a9d8f' },
    { name: 'Phòng Suite Hoàng Gia', occupied: 38, total: 42, rate: '6.200.000 ₫ / đêm', color: '#e8a700' },
    { name: 'Biệt Thự Luxury Villa', occupied: 18, total: 20, rate: '12.500.000 ₫ / đêm', color: '#c98e00' }
  ]

  // Nhật ký thao tác gần đây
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
      detail: 'Tạo tài khoản lễ tân ca sáng: le.thao@arecaresort.vn',
      user: 'Nguyễn Văn Quản Trị',
      time: '45 phút trước',
      type: 'user'
    },
    {
      action: 'Đăng nhập hệ thống thành công',
      detail: 'Xác thực bảo mật 2 lớp qua mạng nội bộ IP 192.168.1.108',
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
              <CrownOutlined/> ✦ ARECA RESORT & SPA ✦ KHÁCH SẠN 5 SAO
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
            Chào mừng bạn đến với Cổng Quản Trị Vận Hành 5 Sao Areca Resort Ninh Bình.
            Hiện hệ thống đang hoạt động với hiệu suất tối ưu và bảo mật đa tầng.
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
            <div className="dash-kpi-card__value">{kpi.value}</div>
            <div className="dash-kpi-card__sub">{kpi.subText}</div>
            <div className="dash-kpi-card__trend">
              <RiseOutlined style={{ color: '#52c41a', marginRight: 4 }}/>
              <span>{kpi.trend}</span>
            </div>
          </div>
        ))}
      </div>

      {/* 3. NỘI DUNG CHI TIẾT: TÌNH TRẠNG PHÒNG & NHẬT KÝ THAO TÁC */}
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
                  Theo dõi tỷ lệ lấp đầy theo 4 hạng phòng tiêu chuẩn resort
                </p>
              </div>
              <Tag color="cyan">150 Phòng tổng cộng</Tag>
            </div>

            <div className="room-status-list">
              {roomCategories.map((cat, i) => {
                const percent = Math.round((cat.occupied / cat.total) * 100)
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
                <span><i style={{ background: '#1e4752' }}/> Đang có khách: <strong>135 phòng</strong></span>
                <span><i style={{ background: '#f0ecdf' }}/> Sẵn sàng đón khách: <strong>15 phòng</strong></span>
              </div>
              <a href="/" target="_blank" rel="noopener noreferrer" className="room-status-link">
                Xem chi tiết sơ đồ phòng →
              </a>
            </div>
          </div>
        </Col>

        {/* Cột phải: Thao tác nhanh & Nhật ký gần đây */}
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
              <div className="dash-support-icon">🛡️</div>
              <div className="dash-support-text">
                <strong>An Toàn & Bảo Mật Hệ Thống 5 Sao</strong>
                <p>Mọi thao tác quản trị đều được mã hóa và lưu trữ kiểm toán tự động.</p>
              </div>
            </div>
          </div>
        </Col>
      </Row>
    </div>
  )
}

export default Dashboard
