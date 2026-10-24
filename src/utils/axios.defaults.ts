import axios from 'axios'

/**
 * axios config
 */
// Khi chạy Vite local, dùng đường dẫn tương đối để proxy chuyển tới API local.
// URL production chỉ được dùng trong bản build production.
if (!import.meta.env.DEV && import.meta.env.VITE_APP_API_DNS) {
  axios.defaults.baseURL = import.meta.env.VITE_APP_API_DNS
}
