import { useEffect, useState } from 'react'
import { useLocation, useHistory, Link } from 'react-router-dom'
import axios from 'axios'
import { FaCheck, FaTimes, FaSpinner, FaArrowLeft } from 'react-icons/fa'
import './CheckoutPage.scss'

export default function BookingResultPage() {
  const location = useLocation()
  const history = useHistory()
  const [status, setStatus] = useState('checking') // checking, success, failed
  const [message, setMessage] = useState('Đang kiểm tra trạng thái thanh toán...')
  const [bookingCode, setBookingCode] = useState('')

  useEffect(() => {
    const checkPaymentStatus = async () => {
      try {
        const searchParams = new URLSearchParams(location.search)
        const orderCode = searchParams.get('orderCode')
        const paymentStatus = searchParams.get('status')

        if (!orderCode) {
          setStatus('failed')
          setMessage('Thiếu thông tin đơn hàng')
          return
        }

        // Kiểm tra trạng thái từ backend
        const response = await axios.get(`/api/public/bookings/payos-status/${orderCode}`)
        
        if (response.data.status === 200 && response.data.data) {
          const data = response.data.data
          setBookingCode(data.BookingCode || data.bookingCode || '')
          
          if (data.IsPaid || data.isPaid || paymentStatus === 'PAID') {
            setStatus('success')
            setMessage('Thanh toán thành công!')
          } else {
            setStatus('failed')
            setMessage('Thanh toán chưa hoàn tất. Vui lòng thử lại hoặc liên hệ hỗ trợ.')
          }
        } else {
          // Fallback: check URL params
          if (paymentStatus === 'PAID') {
            setStatus('success')
            setMessage('Thanh toán thành công!')
          } else {
            setStatus('failed')
            setMessage('Không thể xác thực thanh toán')
          }
        }
      } catch (error) {
        console.error('Check payment error:', error)
        // Fallback to URL params
        const searchParams = new URLSearchParams(location.search)
        const paymentStatus = searchParams.get('status')
        
        if (paymentStatus === 'PAID') {
          setStatus('success')
          setMessage('Thanh toán thành công!')
        } else {
          setStatus('failed')
          setMessage('Có lỗi xảy ra khi kiểm tra thanh toán')
        }
      }
    }

    checkPaymentStatus()
  }, [location])

  if (status === 'checking') {
    return (
      <div className="checkout-page">
        <div className="checkout-result-checking">
          <FaSpinner className="fa-spin" style={{ fontSize: 48, color: '#e8a700' }} />
          <h2>Đang kiểm tra kết quả thanh toán...</h2>
          <p>Vui lòng đợi giây lát</p>
        </div>
      </div>
    )
  }

  return (
    <div className="checkout-page">
      <div className={`checkout-result ${status === 'success' ? 'success' : 'failed'}`}>
        <div className="result-icon">
          {status === 'success' ? <FaCheck/> : <FaTimes/>}
        </div>
        <h2>{status === 'success' ? 'Thanh Toán Thành Công!' : 'Thanh Toán Thất Bại'}</h2>
        <p className="result-message">{message}</p>
        
        {bookingCode && (
          <div className="booking-code-badge">
            Mã đặt phòng: <strong>{bookingCode}</strong>
          </div>
        )}

        <div className="result-actions">
          <Link to="/" className="btn-primary-home">
            <FaArrowLeft/> Về trang chủ
          </Link>
          <Link to="/rooms" className="btn-secondary-print">
            Xem phòng khác
          </Link>
        </div>
      </div>
    </div>
  )
}