import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react'

export interface CartItem {
  roomTypeId: string
  slug: string
  name: string
  image: string
  priceNumber: number
  quantity: number
  maxAdults: number
  area: number
  freeRooms?: number
  maxChildren?: number
  adults?: number
  children?: number
}

export interface CartState {
  items: CartItem[]
  checkIn: string
  checkOut: string
  adults: number
  children: number
}

interface CartContextValue {
  cart: CartState
  totalItems: number
  totalPrice: number
  addItem: (item: Omit<CartItem, 'quantity'>, qty?: number) => void
  updateQty: (roomTypeId: string, qty: number) => void
  updateItemGuests: (roomTypeId: string, adults: number, children: number) => void
  removeItem: (roomTypeId: string) => void
  clearCart: () => void
  setDates: (checkIn: string, checkOut: string) => void
  setGuests: (adults: number, children: number) => void
}

const CART_KEY = 'hotel_cart'

const todayISO = () => new Date().toISOString().split('T')[0]
const tomorrowISO = () => {
  const d = new Date()
  d.setDate(d.getDate() + 1)
  return d.toISOString().split('T')[0]
}

const defaultCart: CartState = {
  items: [],
  checkIn: todayISO(),
  checkOut: tomorrowISO(),
  adults: 2,
  children: 0
}

const CartContext = createContext<CartContextValue | null>(null)

function loadCart(): CartState {
  try {
    const raw = localStorage.getItem(CART_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as CartState
      // Đảm bảo ngày không phải quá khứ
      const today = todayISO()
      if (parsed.checkIn < today) {
        parsed.checkIn = today
        parsed.checkOut = tomorrowISO()
      }
      return parsed
    }
  } catch (_e) {
    // ignore
  }
  return { ...defaultCart }
}

function saveCart(cart: CartState) {
  try {
    localStorage.setItem(CART_KEY, JSON.stringify(cart))
  } catch (_e) {
    // ignore
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartState>(loadCart)

  useEffect(() => {
    saveCart(cart)
  }, [cart])

  const totalItems = cart.items.reduce((sum, item) => sum + item.quantity, 0)

  const totalPrice = cart.items.reduce(
    (sum, item) => sum + item.priceNumber * item.quantity,
    0
  )

  const addItem = useCallback((item: Omit<CartItem, 'quantity'>, qty = 1) => {
    setCart((prev) => {
      const existing = prev.items.find((i) => i.roomTypeId === item.roomTypeId)
      if (existing) {
        return {
          ...prev,
          items: prev.items.map((i) => {
            if (i.roomTypeId !== item.roomTypeId) return i
            return {
              ...i,
              quantity: Math.max(1, i.quantity + qty),
              maxChildren: item.maxChildren ?? i.maxChildren,
              adults: i.adults ?? item.adults,
              children: i.children ?? item.children
            }
          })
        }
      }
      return {
        ...prev,
        items: [
          ...prev.items,
          {
            ...item,
            adults: item.adults ?? item.maxAdults ?? 2,
            children: item.children ?? 0,
            quantity: Math.max(1, qty)
          }
        ]
      }
    })
  }, [])

  const updateQty = useCallback((roomTypeId: string, qty: number) => {
    setCart((prev) => ({
      ...prev,
      items: prev.items
        .map((i) => (i.roomTypeId === roomTypeId ? { ...i, quantity: Math.max(1, qty) } : i))
        .filter((i) => i.quantity > 0)
    }))
  }, [])

  const updateItemGuests = useCallback((roomTypeId: string, adults: number, children: number) => {
    setCart((prev) => ({
      ...prev,
      items: prev.items.map((i) =>
        i.roomTypeId === roomTypeId ? { ...i, adults, children } : i
      )
    }))
  }, [])

  const removeItem = useCallback((roomTypeId: string) => {
    setCart((prev) => ({
      ...prev,
      items: prev.items.filter((i) => i.roomTypeId !== roomTypeId)
    }))
  }, [])

  const clearCart = useCallback(() => {
    setCart({ ...defaultCart, checkIn: todayISO(), checkOut: tomorrowISO() })
  }, [])

  const setDates = useCallback((checkIn: string, checkOut: string) => {
    setCart((prev) => ({ ...prev, checkIn, checkOut }))
  }, [])

  const setGuests = useCallback((adults: number, children: number) => {
    setCart((prev) => ({ ...prev, adults, children }))
  }, [])

  return (
    <CartContext.Provider value={{ cart, totalItems, totalPrice, addItem, updateQty, updateItemGuests, removeItem, clearCart, setDates, setGuests }}>
      {children}
    </CartContext.Provider>
  )
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used within CartProvider')
  return ctx
}
