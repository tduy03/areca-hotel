import axios from 'axios'

export const networkInterceptor: Parameters<
  typeof axios.interceptors.request.use
>[0] = (config) => {
  return config
}
