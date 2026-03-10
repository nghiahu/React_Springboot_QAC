import { useState, useEffect } from 'react'
import { UserResponse, ResponseWrapper } from '../interfaces/user.interface'
import { getUserProfile, getUserById } from '../apis/admins/user.api'

interface UseUserReturn {
  user: UserResponse | null
  loading: boolean
  error: string | null
  refetch: () => Promise<void>
  reload: () => Promise<void>
}

export const useUserProfile = (): UseUserReturn => {
  const [user, setUser] = useState<UserResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchUserProfile = async () => {
    try {
      setLoading(true)
      setError(null)
      const response: ResponseWrapper<UserResponse> = await getUserProfile()
      if (response.data) {
        setUser(response.data)
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch user profile'
      setError(message)
      console.error('Error fetching user profile:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchUserProfile()
  }, [])

  return {
    user,
    loading,
    error,
    refetch: fetchUserProfile,
    reload: fetchUserProfile,
  }
}

export const useUserDetail = (userId: string | number | undefined): UseUserReturn => {
  const [user, setUser] = useState<UserResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchUser = async () => {
    try {
      setLoading(true)
      setError(null)
      if (!userId) {
        setError('User ID is required')
        setLoading(false)
        return
      }
      const response: ResponseWrapper<UserResponse> = await getUserById(userId)
      if (response.data) {
        setUser(response.data)
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch user'
      setError(message)
      console.error('Error fetching user:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchUser()
  }, [userId])

  return {
    user,
    loading,
    error,
    refetch: fetchUser,
    reload: fetchUser,
  }
}
