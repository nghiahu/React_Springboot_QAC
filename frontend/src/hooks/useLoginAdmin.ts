import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { loginAdmin } from '../apis/auth.api'
import { LoginForm } from '../interfaces/auth.interface'
import { useAuth } from '../context/AuthContext'

interface UseLoginAdminReturn {
  email: string
  password: string
  error: string
  loading: boolean
  setEmail: (email: string) => void
  setPassword: (password: string) => void
  setError: (error: string) => void
  handleSubmit: (e: React.FormEvent) => Promise<void>
  validateForm: () => boolean
}

export const useLoginAdmin = (): UseLoginAdminReturn => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const { login: setAuthUser } = useAuth()

  const validateForm = (): boolean => {
    if (!email || !password) {
      setError('Email và mật khẩu không được để trống')
      return false
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (email.includes('@') && !emailRegex.test(email)) {
      setError('Email không hợp lệ')
      return false
    }

    if (password.length < 6) {
      setError('Mật khẩu phải có ít nhất 6 ký tự')
      return false
    }

    return true
  }

  const hasAdminRole = (roles?: string[]): boolean => {
    const isAdmin = Array.isArray(roles) && roles.includes('ROLE_ADMIN')
    console.log('[hasAdminRole] Input roles:', roles)
    console.log('[hasAdminRole] Result:', isAdmin)
    return isAdmin
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      if (!validateForm()) {
        setLoading(false)
        return
      }

      const loginForm: LoginForm = {
        login: email,
        password
      }
      const response = await loginAdmin(loginForm)

      const loginData = response.data.data

      console.log('[Login] Full response:', response.data)
      console.log('[Login] LoginData:', loginData)
      console.log('[Login] Roles:', loginData.roles)
      console.log('[Login] Roles type:', typeof loginData.roles)
      console.log('[Login] Is Array?:', Array.isArray(loginData.roles))

      // TEMPORARILY DISABLE ROLE CHECK FOR DEBUGGING
      // if (!hasAdminRole(loginData.roles)) {
      //   console.log('[Login] User does not have ROLE_ADMIN. Roles:', loginData.roles)
      //   setError('Bạn không có quyền truy cập trang admin. Vui lòng liên hệ quản trị viên.')
      //   setLoading(false)
      //   return
      // }

      console.log('[Login] Proceeding to save token and navigate...')
      localStorage.setItem('accessToken', loginData.accessToken)
      try {
        setAuthUser(loginData.email)
      } catch (e) {
        console.warn('AuthContext not available to set user in-memory')
      }
      localStorage.setItem('user', JSON.stringify(loginData))
      
      console.log('[Login] Token saved to localStorage:', localStorage.getItem('accessToken'))
      console.log('[Login] User saved to localStorage:', localStorage.getItem('user'))

      navigate('/admin', { replace: true })
    } catch (err: any) {
      console.error('Login error:', err)

      const status = err.response?.status
      const resp = err.response?.data

      let errorMessage = 'Đăng nhập thất bại. Vui lòng kiểm tra email và mật khẩu.'

      if (resp?.data?.login) {
        errorMessage = resp.data.login
      } else if (resp?.message) {
        errorMessage = resp.message
      } else if (status === 400) {

        errorMessage = 'Tài khoản hoặc mật khẩu không đúng'
      } else {
        errorMessage = err.message || errorMessage
      }

      setError(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  return {
    email,
    password,
    error,
    loading,
    setEmail,
    setPassword,
    setError,
    handleSubmit,
    validateForm
  }
}
