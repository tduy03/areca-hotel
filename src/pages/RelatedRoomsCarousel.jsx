import { useRef, useState, useEffect } from 'react'
import { FaAngleLeft, FaAngleRight } from 'react-icons/fa'
import './RoomsPage.scss'

/** Carousel ngang cho "PHÒNG KHÁC": vuốt nút, tự chạy, có chấm điều hướng */
export default function RelatedRoomsCarousel({ items, onView }) {
  const trackRef = useRef(null)
  const [activeDot, setActiveDot] = useState(0)

  const CARD_WIDTH = 330
  const CARD_GAP = 22

  const scrollToCard = (index) => {
    const track = trackRef.current
    if (!track) return
    const maxIndex = Math.max(0, items.length - 1)
    const safeIndex = Math.min(Math.max(index, 0), maxIndex)
    track.scrollTo({
      left: safeIndex * (CARD_WIDTH + CARD_GAP),
      behavior: 'smooth'
    })
  }

  const handleScroll = () => {
    const track = trackRef.current
    if (!track) return
    const index = Math.round(track.scrollLeft / (CARD_WIDTH + CARD_GAP))
    setActiveDot(Math.min(Math.max(index, 0), items.length - 1))
  }

  // Tự chạy carousel mỗi 5 giây
  useEffect(() => {
    if (items.length <= 1) return undefined
    const timer = setInterval(() => {
      const track = trackRef.current
      if (!track) return
      const atEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - 10
      if (atEnd) {
        track.scrollTo({ left: 0, behavior: 'smooth' })
      } else {
        track.scrollBy({ left: CARD_WIDTH + CARD_GAP, behavior: 'smooth' })
      }
    }, 5000)
    return () => clearInterval(timer)
  }, [items.length])

  if (!items || items.length === 0) return null

  return (
    <div className="related-carousel">
      {items.length > 1 && (
        <>
          <button
            type="button"
            className="related-carousel__nav related-carousel__nav--prev"
            onClick={() => scrollToCard(activeDot - 1)}
            aria-label="Phòng trước"
          >
            <FaAngleLeft/>
          </button>
          <button
            type="button"
            className="related-carousel__nav related-carousel__nav--next"
            onClick={() => scrollToCard(activeDot + 1)}
            aria-label="Phòng tiếp theo"
          >
            <FaAngleRight/>
          </button>
        </>
      )}

      <div ref={trackRef} className="related-carousel__track" onScroll={handleScroll}>
        {items.map((item) => (
          <div key={item.id} className="related-carousel__slide">
            {item.card}
          </div>
        ))}
      </div>

      {items.length > 1 && (
        <div className="related-carousel__dots">
          {items.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              aria-label={`Đến phòng ${idx + 1}`}
              className={`related-carousel__dot ${idx === activeDot ? 'active' : ''}`}
              onClick={() => scrollToCard(idx)}
            />
          ))}
        </div>
      )}
    </div>
  )
}
