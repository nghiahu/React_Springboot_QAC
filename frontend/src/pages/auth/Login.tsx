/// <reference types="vite/client" />
import React, { useState } from "react";
import { login } from "../../apis/auth.api";
import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const { login: setAuthUser } = useAuth()
  const navigate = useNavigate()

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleLogin = async (e: React.FormEvent | React.MouseEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      const loginData = { email, password }
      const res = await login(loginData)
      // res shape may vary; try common fields
      const accessToken = (res && (res.accessToken || (res.data && res.data.accessToken) || res.token)) || null
      const refreshToken = (res && (res.refreshToken || (res.data && res.data.refreshToken))) || null
      const user = (res && (res.user || (res.data && res.data.user))) || { email }

      if (accessToken) localStorage.setItem('accessToken', accessToken)
      if (refreshToken) localStorage.setItem('refreshToken', refreshToken)

      // update auth context (login expects email string)
      try {
        setAuthUser(user.email || email)
      } catch (err) {
        console.warn('AuthContext not available to set user in-memory')
      }

      navigate('/admin')
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Đăng nhập thất bại')
    } finally {
      setLoading(false)
    }
  }

  const socialLogins = (provider: String) => {
    const redirectUri = `http://localhost:3000/auth/${provider}/callback`;

    if (provider === "google") {
      const googleOAuthUrl =
        `https://accounts.google.com/o/oauth2/v2/auth` +
        `?client_id=${import.meta.env.VITE_GOOGLE_CLIENT_ID}` +
        `&redirect_uri=${redirectUri}` +
        `&response_type=code` +
        `&scope=email profile`;

      window.location.href = googleOAuthUrl;
    }

    if (provider === "facebook") {
      const facebookOAuthUrl =
        `https://www.facebook.com/v20.0/dialog/oauth` +
        `?client_id=${import.meta.env.VITE_FACEBOOK_CLIENT_ID}` +
        `&redirect_uri=${redirectUri}` +
        `&response_type=code`;

      window.location.href = facebookOAuthUrl;
  }
};

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="bg-white p-8 rounded-2xl shadow-lg w-full max-w-md">
        <h2 className="text-2xl font-bold text-center mb-6">Đăng nhập</h2>
          
        <form className="space-y-5">
          <div>
          <div>
            <label className="block font-medium mb-1">Email</label>
            <input
              type="email"
              className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Nhập email..."
              onChange={(e) => setEmail(e.target.value)}
              value={email}
            />
          </div>

          <div>
            <label className="block font-medium mb-1">Mật khẩu</label>
            <input
              type="password"
              className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Nhập mật khẩu..."
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
        </div>

          <button
            className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition"
            onClick={handleLogin}
          >
            Đăng nhập
          </button>

          <div className="flex items-center my-4">
            <div className="flex-1 h-px bg-gray-300"></div>
            <span className="px-3 text-gray-500 text-sm">Hoặc</span>
            <div className="flex-1 h-px bg-gray-300"></div>
          </div>

          <div className="space-y-3">
            <button
              type="button"
              className="w-full flex items-center justify-center gap-3 border py-3 rounded-lg hover:bg-gray-50 transition cursor-pointer"
              onClick={() => socialLogins("google")}
            >
              <img
                src="https://www.svgrepo.com/show/475656/google-color.svg"
                alt="google"
                className="w-6 h-6"
              />
              <span className="font-medium">Đăng nhập với Google</span>
            </button>

            <button
              type="button"
              className="w-full flex items-center justify-center gap-3 border py-3 rounded-lg hover:bg-gray-50 transition cursor-pointer"
              onClick={() => socialLogins("facebook")}
            >
              <img
                src="https://www.svgrepo.com/show/448224/facebook.svg"
                alt="facebook"
                className="w-6 h-6"
              />
              <span className="font-medium">Đăng nhập với Facebook</span>
            </button>
          </div>

          <p className="text-center text-sm mt-3">
            Chưa có tài khoản?{" "}
            <a href="/register" className="text-blue-600 font-medium">
              Đăng ký ngay
            </a>
          </p>
        </form>
      </div>
    </div>
  );
}
