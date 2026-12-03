import { useState, useMemo } from 'react'
import { useHistory } from 'react-router-dom'
import {
  FaShoppingCart,
  FaTrashAlt,
  FaUser,
  FaExpandArrowsAlt,
  FaArrowRight,
  FaArrowLeft,
  FaMinus,
  FaPlus
} from 'react-icons/fa'
import { useCart } from '../context/CartContext'
import './CartPage.scss'

const formatVND = (num: number) => `${num.toLocaleString('vi-VN')}₫`

export default function CartPage() {
  const history = useHistory()
  const { cart, totalItems, updateQty, removeItem, clearCart } = useCart()

  const [dateError, setDateError] = useState('')

  /* ---------- Số đêm ---------- */
  const nights = useMemo(() => {
    try {
      const d1 = new Date(cart.checkIn)
      const d2 = new Date(cart.checkOut)
      const diff = Math.round((d2.getTime() - d1.getTime()) / 86400000)
      return diff > 0 ? diff : 1
    } catch {
      return 1
    }
  }, [cart.checkIn, cart.checkOut])

  /* ---------- Tổng tiền theo đêm ---------- */
  const subtotal = cart.items.reduce((sum, item) => sum + item.priceNumber * item.quantity * nights, 0)

  /* ---------- Sang checkout ---------- */
  const handleCheckout = () => {
    if (!cart.checkIn || !cart.checkOut) {
      setDateError('Vui lòng chọn ngày nhận phòng và trả phòng.')
      return
    }
    if (cart.checkIn >= cart.checkOut) {
      setDateError('Ngày trả phòng phải sau ngày nhận phòng.')
      return
    }
    if (cart.items.length === 0) return

    const totalAdults = cart.items.reduce((sum, item) => sum + (Number(item.adults) || 0), 0)
    const totalChildren = cart.items.reduce((sum, item) => sum + (Number(item.children) || 0), 0)

    history.push('/checkout', {
      cartItems: cart.items,
      checkIn: cart.checkIn,
      checkOut: cart.checkOut,
      adults: totalAdults || cart.adults,
      children: totalChildren,
      nights
    })
  }

  return (
    <div className="cart-page">
      {/* Hero */}
      <section className="cart-hero">
        <div className="cart-hero__content">
          <h1 className="cart-hero__title">Danh sách đã chọn</h1>
          <nav className="cart-hero__breadcrumb">
            <a href="/">Trang chủ</a>
            <span className="dot">•</span>
            <a href="/rooms">Phòng nghỉ</a>
            <span className="dot">•</span>
            <span className="current">Danh sách đã chọn</span>
          </nav>
        </div>
      </section>

      <div className="cart-wrapper">
        {/* ===== EMPTY STATE ===== */}
        {cart.items.length === 0 && (
          <div className="cart-empty">
            <span className="empty-icon">🛒</span>
            <h2>Danh sách trống</h2>
            <p>Bạn chưa thêm loại phòng nào. Hãy khám phá và chọn phòng nghỉ phù hợp!</p>
            <a href="/rooms" className="btn-explore">
              <span><FaArrowLeft/> Khám phá phòng nghỉ</span>
            </a>
          </div>
        )}

        {/* ===== ITEMS COLUMN ===== */}
        {cart.items.length > 0 && (
          <div className="cart-items-col">
            {/* Header: Title & Clear all */}
            <div className="cart-items-header">
              <h2 className="cart-section-title">
                Loại phòng đã chọn
                <span className="count-badge">{cart.items.length}</span>
              </h2>
              <button
                type="button"
                className="btn-clear-cart"
                onClick={() => {
                  if (window.confirm('Bạn có chắc chắn muốn xóa toàn bộ danh sách đã chọn?')) {
                    clearCart()
                  }
                }}
                title="Xóa tất cả danh sách"
              >
                <FaTrashAlt/> <span>Xóa tất cả</span>
              </button>
            </div>

            {/* Room Cards */}
            {cart.items.map((item) => {
              const itemSubtotal = item.priceNumber * item.quantity * nights
              const itemAdults = Number(item.adults) || 1
              const itemChildren = Number(item.children) || 0
              const maxChildren = Number(item.maxChildren) || 2
              const maxAdults = Number(item.maxAdults) || 2
              return (
                <div key={item.roomTypeId} className="cart-room-card">
                  <div className="card-img">
                    <img
                      src={item.image || '/images/room_superior.jpg'}
                      alt={item.name}
                    />
                  </div>
                  <div className="card-content">
                    <div className="card-header">
                      <h3 className="room-name">{item.name}</h3>
                      <button
                        type="button"
                        className="btn-remove"
                        onClick={() => removeItem(item.roomTypeId)}
                        title="Xóa khỏi giỏ"
                      >
                        <FaTrashAlt/>
                      </button>
                    </div>

                    <div className="card-specs">
                      <span><FaUser/> Tối đa {itemAdults <= maxAdults ? maxAdults : itemAdults} người lớn</span>
                      <span><FaExpandArrowsAlt/> {item.area} m²</span>
                    </div>

                    {/* Ngày & khách của loại phòng này (chỉ hiển thị) */}
                    <div className="card-stay-info">
                      <div className="stay-grid">
                        <div className="stay-readonly-field">
                          <label>Nhận phòng</label>
                          <span className="stay-val">{cart.checkIn || '-'}</span>
                        </div>
                        <div className="stay-readonly-field">
                          <label>Trả phòng</label>
                          <span className="stay-val">{cart.checkOut || '-'}</span>
                        </div>
                        <div className="stay-readonly-field">
                          <label>Người lớn</label>
                          <span className="stay-val">{itemAdults} (tối đa {maxAdults})</span>
                        </div>
                        <div className="stay-readonly-field">
                          <label>Trẻ em</label>
                          <span className="stay-val">{itemChildren} (tối đa {maxChildren})</span>
                        </div>
                      </div>
                    </div>

                    <div className="card-price-row">
                      <div>
                        <div className="price-unit">
                          <span className="price-val">{formatVND(item.priceNumber)}</span> / phòng / đêm
                        </div>
                        <div className="price-sub">
                          Tổng: {formatVND(itemSubtotal)} ({item.quantity} phòng × {nights} đêm)
                        </div>
                      </div>

                      {/* Stepper */}
                      <div className="qty-stepper">
                        <button
                          type="button"
                          className="qty-btn"
                          onClick={() => updateQty(item.roomTypeId, item.quantity - 1)}
                          disabled={item.quantity <= 1}
                        >
                          <FaMinus/>
                        </button>
                        <span className="qty-val">{item.quantity}</span>
                        <button
                          type="button"
                          className="qty-btn"
                          onClick={() => updateQty(item.roomTypeId, item.quantity + 1)}
                          disabled={item.freeRooms !== undefined && item.quantity >= item.freeRooms}
                        >
                          <FaPlus/>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}

            {dateError && <div className="cart-stay-error">{dateError}</div>}
          </div>
        )}

        {/* ===== SIDEBAR ===== */}
        {cart.items.length > 0 && (
          <aside className="cart-summary-sidebar">
            {/* Summary Card */}
            <div className="summary-card">
              <div className="summary-card__header">
                <h3><FaShoppingCart/> Tổng Đơn Hàng</h3>
              </div>
              <div className="summary-card__body">
                {/* Room List */}
                <div className="summary-room-list">
                  {cart.items.map((item) => (
                    <div key={item.roomTypeId} className="summary-room-item">
                      <img
                        src={item.image || '/images/room_superior.jpg'}
                        alt={item.name}
                      />
                      <div className="item-info">
                        <div className="item-name">{item.name}</div>
                        <div className="item-qty">{item.quantity} phòng × {nights} đêm</div>
                      </div>
                      <div className="item-price">
                        {formatVND(item.priceNumber * item.quantity * nights)}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="summary-divider"/>

                <div className="summary-calc">
                  <div className="calc-row">
                    <span>Tổng phòng:</span>
                    <strong>{totalItems} phòng</strong>
                  </div>
                  <div className="calc-row">
                    <span>Thời gian:</span>
                    <strong>{nights} đêm</strong>
                  </div>
                  <div className="calc-row">
                    <span>Tiền phòng:</span>
                    <span>{formatVND(subtotal)}</span>
                  </div>
                  <div className="calc-row note">
                    <span>* Thuế &amp; phí tính ở bước thanh toán</span>
                  </div>
                  <div className="calc-row total">
                    <span>TẠM TÍNH:</span>
                    <span className="total-amount">{formatVND(subtotal)}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* CTA Buttons */}
            <button
              type="button"
              className="btn-to-checkout"
              onClick={handleCheckout}
              disabled={cart.items.length === 0}
            >
              Tiến hành thanh toán <FaArrowRight/>
            </button>

            <a href="/rooms" className="btn-continue-shopping">
              <span><FaArrowLeft/> Tiếp tục chọn phòng</span>
            </a>

            {/* Trust Box */}
            {/* <div className="cart-trust-box">
              <div className="trust-item">
                <FaShieldAlt/> Bảo mật thanh toán SSL 256-bit
              </div>
              <div className="trust-item">
                <FaCheck/> Xác nhận giữ chỗ tức thì qua email
              </div>
              <div className="trust-item">
                <FaConciergeBell/> Hỗ trợ 24/7: +84 28 3822 0000
              </div>
            </div> */}
          </aside>
        )}
      </div>
    </div>
  )
}
