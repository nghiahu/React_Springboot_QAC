import axios from 'axios'
import { log } from 'node:console';

const API = import.meta.env.VITE_API_URL || "";

const api = axios.create({
  baseURL:  `${API}/api/v1`,
  headers: {
    'Content-Type': 'application/json',
  },
})

api.interceptors.request.use(
  (config) => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null
    console.log('[API Interceptor] Token:', token ? 'Found' : 'NOT FOUND')
    console.log('[API Interceptor] Config headers before:', config.headers)
    
    if (token) {
      config.headers = config.headers || {}
      config.headers['Authorization'] = `Bearer ${token}`
      console.log('[API Interceptor] Authorization header set:', config.headers['Authorization'])
    } else {
      console.warn('[API Interceptor] No token found in localStorage!')
    }
    
    console.log('[API Interceptor] Final headers:', config.headers)
    return config
  },
  (error) => Promise.reject(error)
)

// Handle 401 globally: clear tokens but DO NOT force-redirect.
// This prevents UI actions (like marking a notification read) from immediately
// redirecting the user. Components can handle the error and show a message.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status
    if (status === 401) {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('accessToken')
        localStorage.removeItem('refreshToken')
      }
      // do not redirect here; return rejected promise so callers can handle it
    }
    return Promise.reject(error)
  }
)
export default api