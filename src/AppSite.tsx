import { useEffect, useState } from 'react'
import { Switch, Route, useHistory, useLocation } from 'react-router-dom'
import { ToastContainer } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'
import { FaChevronUp } from 'react-icons/fa'

import Header from './components/Header'
import Hero from './components/Hero'
import BookingSection from './components/BookingSection'
import AboutSection from './components/AboutSection'
import RoomsSection from './components/RoomsSection'
import ServicesSection from './components/ServicesSection'
import GallerySection from './components/GallerySection'
import VideoSection from './components/VideoSection'
import TestimonialsSection from './components/TestimonialsSection'
import BlogSection from './components/BlogSection'
import Footer from './components/Footer'
import AboutPage from './pages/AboutPage'
import ServicesPage from './pages/ServicesPage'
import GalleryPage from './pages/GalleryPage'
import NewsPage from './pages/NewsPage'
import ContactPage from './pages/ContactPage'
import RoomDetailPage from './pages/RoomDetailPage'
import RoomsPage from './pages/RoomsPage'
import CartPage from './pages/CartPage'
import CheckoutPage from './pages/CheckoutPage'
import BookingResultPage from './pages/BookingResultPage'
import BlogDetailPage from './pages/BlogDetailPage'
import { CartProvider } from './context/CartContext'
import './index.css'
import './App.css'

function HomePage() {
  return (
    <>
      <Hero/>
      <BookingSection/>
      <AboutSection/>
      <RoomsSection/>
      <ServicesSection/>
      <GallerySection/>
      <VideoSection/>
      <TestimonialsSection/>
      <BlogSection/>
    </>
  )
}

export default function App() {
  const [showTop, setShowTop] = useState(false)
  const history = useHistory()
  const location = useLocation()

  useEffect(() => {
    const handleScroll = () => setShowTop(window.scrollY > 400)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // Scroll to top on route change
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [location.pathname])

  const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' })

  return (
    <CartProvider>
      <Header/>
      <main>
        <Switch>
          <Route exact path="/" component={HomePage}/>
          <Route path="/about" render={() => <AboutPage onNavigateHome={() => history.push('/')}/>}/>
          <Route path="/services" render={() => <ServicesPage onNavigateHome={() => history.push('/')}/>}/>
          <Route path="/gallery" component={GalleryPage}/>
          <Route path="/news/:id" component={BlogDetailPage}/>
          <Route path="/blog/:id" component={BlogDetailPage}/>
          <Route exact path="/news" component={NewsPage}/>
          <Route exact path="/blog" component={NewsPage}/>
          <Route path="/contact" component={ContactPage}/>
          <Route exact path="/rooms" component={RoomsPage}/>
          <Route path="/rooms/:id" component={RoomDetailPage}/>
          <Route path="/room/:id" component={RoomDetailPage}/>
          <Route exact path="/booking" component={RoomDetailPage}/>
          <Route exact path="/cart" component={CartPage}/>
          <Route exact path="/checkout" component={CheckoutPage}/>
          <Route exact path="/booking/result" component={BookingResultPage}/>
          <Route path="*" component={HomePage}/>
        </Switch>
      </main>
      <Footer/>

      {/* Back to Top */}
      <button
        className={`back-to-top ${showTop ? 'visible' : ''}`}
        onClick={scrollToTop}
        aria-label="Về đầu trang"
      >
        <FaChevronUp/>
      </button>

      <ToastContainer
        position="top-right"
        autoClose={4000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        pauseOnHover
      />
    </CartProvider>
  )
}
