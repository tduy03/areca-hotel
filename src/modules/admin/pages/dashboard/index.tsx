import { useSelector } from 'react-redux'
import { getProfile } from 'src/store/selectors'

const Dashboard = () => {
  const profile = useSelector(getProfile)
  const displayName = profile?.fullName || profile?.name || profile?.userName || 'Quản trị viên'

  return (
    <>
      <div className="dash-welcome">
        <div>
          <h2>Tổng quan</h2>
          <p>Chào mừng {displayName} đến với Hệ thống quản trị khách sạn VDCD Hotel</p>
        </div>
      </div>

      <div className="dash-developing">
        <span>Đang phát triển</span>
      </div>
    </>
  )
}

export default Dashboard
