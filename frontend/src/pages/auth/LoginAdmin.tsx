import React from 'react'
import { Link } from 'react-router-dom'
import { useLoginAdmin } from '../../hooks/useLoginAdmin'

export default function LoginAdmin() {
  const { email, password, error, loading, setEmail, setPassword, handleSubmit } = useLoginAdmin()

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="w-full max-w-3xl grid lg:grid-cols-2 gap-6 items-center">
        <div className="bg-white p-8 rounded-lg shadow">
          <div className="mb-6 text-center">
            <h1 className="text-2xl font-semibold">Sign in</h1>
            <p className="text-sm text-gray-500">Enter your email and password below to log into your account</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 bg-red-100 border border-red-400 text-red-700 rounded-md text-sm">
                {error}
              </div>
            )}

            <div>
              <label className="block text-sm font-medium mb-1">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={loading}
                className="w-full p-3 border rounded-md focus:outline-none focus:ring-2 focus:ring-sky-500 disabled:bg-gray-100"
                placeholder="name@example.com"
                
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={loading}
                className="w-full p-3 border rounded-md focus:outline-none focus:ring-2 focus:ring-sky-500 disabled:bg-gray-100"
                placeholder="********"
              />
            </div>

            <button 
              type="submit" 
              disabled={loading}
              className="w-full bg-sky-600 text-white py-3 rounded-md font-semibold hover:bg-sky-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition"
            >
              {loading ? 'Đang đăng nhập...' : 'Sign in'}
            </button>

            <div className="mt-2 text-center">
              <Link to="/forgot-password-admin" className="text-sm text-sky-600 hover:underline">Quên mật khẩu?</Link>
            </div>

            <div className="text-center text-xs text-gray-500">All login activities are monitored and logged for security purposes.</div>
          </form>

          <div className="mt-4">
          <div className="mt-4 text-xs text-center text-gray-400">
            Having trouble signing in? Contact IT support.
          </div>
          </div>
        </div>

        <div className="hidden lg:flex items-center justify-center">
          <div className="w-full max-w-sm text-center">
            {/* <img src="/images/dashboard-light.png" alt="dashboard" className="mx-auto mb-4" /> */}
            <h2 className="text-lg font-medium">Welcome back</h2>
            <p className="text-sm text-gray-500">Manage users, posts and site content from a simple admin dashboard.</p>
          </div>
        </div>
      </div>
    </div>
  )
}
