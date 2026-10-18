import { StrictMode } from 'react'
import ReactDOM from 'react-dom'
import { BrowserRouter } from 'react-router-dom'
import App from './App.jsx'
import AdminApp from './App.tsx'
import './utils/axios.config'

const isAdminRoute = window.location.pathname.startsWith('/admin')

if (isAdminRoute) {
  ReactDOM.render(
    <StrictMode>
      <AdminApp/>
    </StrictMode>,
    document.getElementById('root')
  )
} else {
  ReactDOM.render(
    <StrictMode>
      <BrowserRouter>
        <App/>
      </BrowserRouter>
    </StrictMode>,
    document.getElementById('root')
  )
}
