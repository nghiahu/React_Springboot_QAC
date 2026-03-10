import React, { useState, useRef } from 'react'
import { sendOtp, verifyOtp, resetPassword } from '../../apis/otp.api'
import { useNavigate } from 'react-router-dom'

export default function ForgotPasswordAdmin() {
  const [step, setStep] = useState<'email' | 'otp' | 'reset'>('email')
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [message, setMessage] = useState<string | null>(null)

  // OTP
  const [otp, setOtp] = useState<string[]>(['', '', '', '', '', ''])
  const inputsRef = useRef<HTMLInputElement[]>([])

  // reset
  const [token, setToken] = useState<string | null>(null)
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  const navigate = useNavigate()

  const handleSendOtp = async (e?: React.FormEvent) => {
    e?.preventDefault()
    setError(null)
    setMessage(null)
    setLoading(true)
    try {
      await sendOtp(email)
      setMessage('OTP đã được gửi về email nếu email tồn tại trong hệ thống.')
      setStep('otp')
      // focus first input
      setTimeout(() => inputsRef.current[0]?.focus(), 100)
    } catch (err: any) {
      setError(err?.response?.data?.message || err.message || 'Lỗi khi gửi OTP')
    } finally {
      setLoading(false)
    }
  }

  const handleChangeOtp = (index: number, value: string) => {
    if (!/^[0-9]*$/.test(value) && value !== '') return
    const next = [...otp]
    next[index] = value.slice(-1)
    setOtp(next)
    if (value && index < inputsRef.current.length - 1) {
      inputsRef.current[index + 1]?.focus()
    }
  }

  const handleVerifyOtp = async (e?: React.FormEvent) => {
    e?.preventDefault()
    setError(null)
    setMessage(null)
    const code = otp.join('')
    if (code.length !== 6) {
      setError('Vui lòng nhập đủ 6 chữ số OTP')
      return
    }
    setLoading(true)
    try {
      const res = await verifyOtp({ email, otp: code })
      // assuming API returns token in data
      const resetToken = res?.data || res
      setToken(resetToken)
      setMessage('Xác thực OTP thành công. Bạn có thể đặt lại mật khẩu.')
      setStep('reset')
    } catch (err: any) {
      setError(err?.response?.data?.message || err.message || 'Xác thực OTP thất bại')
    } finally {
      setLoading(false)
    }
  }

  const handleResetPassword = async (e?: React.FormEvent) => {
    e?.preventDefault()
    setError(null)
    if (!token) {
      setError('Token không hợp lệ. Vui lòng thử lại.')
      return
    }
    if (newPassword.length < 8) {
      setError('Mật khẩu phải có ít nhất 8 ký tự')
      return
    }
    if (newPassword !== confirmPassword) {
      setError('Mật khẩu xác nhận không khớp')
      return
    }
    setLoading(true)
    try {
      await resetPassword({ token, newPassword })
      setMessage('Đổi mật khẩu thành công. Đang chuyển về trang đăng nhập...')
      setTimeout(() => navigate('/loginAdmin'), 1200)
    } catch (err: any) {
      setError(err?.response?.data?.message || err.message || 'Đổi mật khẩu thất bại')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#d8d3f6]">
      <div className="w-full max-w-lg px-4">
        <div className="bg-white rounded-xl shadow-lg p-8 mx-auto">

          {/* Header / title */}
          {step === 'otp' ? (
            <div className="text-center mb-6">
              <h1 className="text-2xl font-semibold">Verify</h1>
              <p className="text-sm text-gray-500">Your code was sent to you via email</p>
            </div>
          ) : step === 'email' ? (
            <div className="text-center mb-6">
              <h1 className="text-2xl font-semibold">Reset Password</h1>
              <p className="text-sm text-gray-500">Enter your email to receive a verification code</p>
            </div>
          ) : (
            <div className="text-center mb-6">
              <h1 className="text-2xl font-semibold">Change Password</h1>
              <p className="text-sm text-gray-500">Enter your new password</p>
            </div>
          )}

          {error && <div className="p-2 text-sm bg-red-100 text-red-700 rounded mb-3">{error}</div>}
          {message && <div className="p-2 text-sm bg-green-100 text-green-700 rounded mb-3">{message}</div>}

          {/* Email step */}
          {step === 'email' && (
            <form onSubmit={handleSendOtp} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={loading}
                  required
                  className="w-full p-3 border rounded-md focus:outline-none focus:ring-2 focus:ring-sky-500 disabled:bg-gray-100"
                  placeholder="name@example.com"
                />
              </div>
              <div className="text-center">
                <button className="mt-2 w-40 bg-sky-600 text-white py-2 rounded-md" disabled={loading || !email}>
                  {loading ? 'Sending...' : 'Send OTP'}
                </button>
              </div>
            </form>
          )}

          {/* OTP step */}
          {step === 'otp' && (
            <form onSubmit={handleVerifyOtp} className="space-y-4" onPaste={(e: React.ClipboardEvent) => {
              e.preventDefault()
              const paste = e.clipboardData.getData('Text').trim().replace(/\D/g, '').slice(0, 6)
              if (paste) {
                const arr = paste.split('')
                const next = ['','','','','','']
                for (let i = 0; i < arr.length; i++) next[i] = arr[i]
                setOtp(next)
                setTimeout(() => inputsRef.current[Math.min(arr.length,5)]?.focus(), 50)
              }
            }}>
              <div className="flex justify-center">
                <div className="flex gap-3">
                  {otp.map((v, i) => (
                    <input
                      key={i}
                      ref={(el) => { if (el) inputsRef.current[i] = el }}
                      className="w-12 h-12 sm:w-14 sm:h-14 text-center text-lg border rounded-md bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                      value={v}
                      onChange={(e) => handleChangeOtp(i, e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Backspace' && !otp[i] && i > 0) {
                          inputsRef.current[i - 1]?.focus()
                        }
                      }}
                      maxLength={1}
                      inputMode="numeric"
                      aria-label={`OTP digit ${i + 1}`}
                    />
                  ))}
                </div>
              </div>

              <div className="text-center mt-4">
                <button className="mx-auto w-32 bg-sky-600 hover:bg-sky-700 text-white py-2 rounded-md" disabled={loading}>
                  {loading ? 'Verifying...' : 'Verify'}
                </button>
              </div>

              <div className="text-center mt-3 text-sm text-gray-500">
                Didn't receive code? <button type="button" onClick={handleSendOtp} className="text-sky-600 hover:underline">Request again</button>
              </div>
            </form>
          )}

          {/* Reset step */}
          {step === 'reset' && (
            <form onSubmit={handleResetPassword} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">New password</label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  disabled={loading}
                  required
                  className="w-full p-3 border rounded-md focus:outline-none focus:ring-2 focus:ring-sky-500 disabled:bg-gray-100"
                  placeholder="New password"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Confirm password</label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  disabled={loading}
                  required
                  className="w-full p-3 border rounded-md focus:outline-none focus:ring-2 focus:ring-sky-500 disabled:bg-gray-100"
                  placeholder="Confirm password"
                />
              </div>
              <div className="text-center">
                <button className="mt-2 w-44 bg-sky-600 text-white py-2 rounded-md" disabled={loading}>
                  {loading ? 'Changing...' : 'Change password'}
                </button>
              </div>
            </form>
          )}

          <div className="mt-6 text-center text-sm">
            <button className="text-sky-600 hover:underline" onClick={() => navigate('/loginAdmin')}>Back to sign in</button>
          </div>
        </div>
      </div>
    </div>
  )
}
