import React from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export const RequireAuth: React.FC<{ children: JSX.Element }> = ({ children }) => {
  const { user, loading } = useAuth()
  const location = useLocation()

  // While restoring auth state from API, don't redirect
  if (loading) {
    return null
  }

  // Check if user exists from context or localStorage
  if (!user) {
    const storedUser = localStorage.getItem('user')
    const token = localStorage.getItem('accessToken')

    // Redirect to login if either user info or token is missing
    if (!storedUser || !token) {
      return <Navigate to="/loginAdmin" state={{ from: location.pathname }} replace />
    }
  }

  return children
}

export default RequireAuth
