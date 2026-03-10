import { useState, useEffect, useCallback, useRef } from 'react'
import {
  countUnreadNotifications,
  getNotifications,
  getNotificationsByType,
  getNotificationSummary,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
} from '../apis/notification.api'
import {
  Notification,
  NotificationSummary,
  NotificationType,
  PageResponse,
} from '../interfaces/notification.interface'
import { wsService } from '../services/websocket'

export interface UseNotificationsOptions {
  adminId?: number
  autoConnect?: boolean
  page?: number
  size?: number
}

export const useNotifications = (options: UseNotificationsOptions = {}) => {
  const {
    adminId,
    autoConnect = true,
    page: initialPage = 0,
    size: initialSize = 10,
  } = options

  // State
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [totalPages, setTotalPages] = useState(0)
  const [totalElements, setTotalElements] = useState(0)
  const [summary, setSummary] = useState<NotificationSummary[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [wsConnected, setWsConnected] = useState(false)

  // Pagination
  const [currentPage, setCurrentPage] = useState(initialPage)
  const [pageSize, setPageSize] = useState(initialSize)
  const [selectedType, setSelectedType] = useState<NotificationType | string | null>(null)

  // Track WebSocket subscriptions for cleanup
  const unsubscribersRef = useRef<(() => void)[]>([])

  /**
   * Load unread count
   */
  const loadUnreadCount = useCallback(async () => {
    try {
      const count = await countUnreadNotifications(adminId)
      setUnreadCount(count)
    } catch (err) {
      console.error('Failed to load unread count', err)
    }
  }, [adminId])

  /**
   * Load notifications list
   */
  const loadNotifications = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)

      let data: PageResponse<Notification>

      if (selectedType) {
        data = await getNotificationsByType(selectedType, currentPage, pageSize, adminId)
      } else {
        data = await getNotifications(currentPage, pageSize, adminId)
      }

      // replace current list with fetched page
      setNotifications(data.content || [])
      setTotalPages(data.totalPages || 0)
      setTotalElements(data.totalElements || 0)
    } catch (err) {
      console.error('Failed to load notifications', err)
      setError('Không thể tải thông báo')
      setNotifications([])
    } finally {
      setLoading(false)
    }
  }, [currentPage, pageSize, selectedType, adminId])

  /**
   * Load next page and append to current notifications (for "load more" behaviour)
   * Deduplicates by ID to prevent duplicates from WebSocket real-time updates
   */
  const loadNextPage = useCallback(async () => {
    try {
      if (loading) return
      if (totalPages && currentPage >= totalPages - 1) return
      setLoading(true)

      const nextPage = currentPage + 1
      let data
      if (selectedType) {
        data = await getNotificationsByType(selectedType, nextPage, pageSize, adminId)
      } else {
        data = await getNotifications(nextPage, pageSize, adminId)
      }

      // Dedup by ID to prevent WebSocket updates from creating duplicates
      const existingIds = new Set(notifications.map(n => n.id))
      const newItems = (data.content || []).filter(item => !existingIds.has(item.id))
      
      setNotifications((prev) => [...prev, ...newItems])
      setTotalPages(data.totalPages || 0)
      setTotalElements(data.totalElements || 0)
      setCurrentPage(nextPage)
    } catch (err) {
      console.error('Failed to load next page', err)
      setError('Không thể tải thêm thông báo')
    } finally {
      setLoading(false)
    }
  }, [currentPage, pageSize, selectedType, adminId, loading, totalPages, notifications])

  /**
   * Load notification summary
   */
  const loadSummary = useCallback(async () => {
    try {
      const data = await getNotificationSummary(adminId)
      setSummary(data)
    } catch (err) {
      console.error('Failed to load summary', err)
    }
  }, [adminId])

  /**
   * Mark notification as read
   */
  const handleMarkAsRead = useCallback(async (notificationId: number) => {
    try {
      await markNotificationAsRead(notificationId)
      // Update local state
      setNotifications((prev) =>
        prev.map((n) => (n.id === notificationId ? { ...n, status: true } : n))
      )
      // Refresh unread count
      await loadUnreadCount()
    } catch (err) {
      console.error('Failed to mark as read', err)
    }
  }, [loadUnreadCount])

  /**
   * Mark all as read
   */
  const handleMarkAllAsRead = useCallback(async () => {
    try {
      await markAllNotificationsAsRead(adminId)
      // Update local state
      setNotifications((prev) => prev.map((n) => ({ ...n, status: true })))
      setUnreadCount(0)
    } catch (err) {
      console.error('Failed to mark all as read', err)
    }
  }, [adminId])

  /**
   * Delete notification
   */
  const handleDeleteNotification = useCallback(async (notificationId: number) => {
    try {
      await deleteNotification(notificationId)
      // Remove from local state
      setNotifications((prev) => prev.filter((n) => n.id !== notificationId))
      // Refresh unread count and summary
      await loadUnreadCount()
      await loadSummary()
    } catch (err) {
      console.error('Failed to delete notification', err)
      throw err
    }
  }, [loadUnreadCount, loadSummary])

  /**
   * Initialize WebSocket connection
   */
  const connectWebSocket = useCallback(async () => {
    try {
      // Clear old subscriptions
      unsubscribersRef.current.forEach((unsub) => unsub())
      unsubscribersRef.current = []

      await wsService.connect()
      setWsConnected(true)

      // Subscribe to new notifications
      const unsubNotification = wsService.subscribe('notification', (data: Notification) => {
        console.log('New notification received', data)
        setNotifications((prev) => [data, ...prev])
        setUnreadCount((prev) => prev + 1)
      })
      unsubscribersRef.current.push(unsubNotification)

      // Subscribe to notification read events
      const unsubRead = wsService.subscribe('notification.read', (data: { id: number }) => {
        setNotifications((prev) =>
          prev.map((n) => (n.id === data.id ? { ...n, status: true } : n))
        )
      })
      unsubscribersRef.current.push(unsubRead)

      // Subscribe to bulk read events
      const unsubReadAll = wsService.subscribe('notification.read-all', () => {
        setNotifications((prev) => prev.map((n) => ({ ...n, status: true })))
        setUnreadCount(0)
      })
      unsubscribersRef.current.push(unsubReadAll)

      // Subscribe to summary updates
      const unsubSummary = wsService.subscribe('notification.summary', (data: NotificationSummary[]) => {
        setSummary(data)
      })
      unsubscribersRef.current.push(unsubSummary)
    } catch (err) {
      console.error('Failed to connect WebSocket', err)
      setWsConnected(false)
    }
  }, [])

  /**
   * Disconnect WebSocket
   */
  const disconnectWebSocket = useCallback(() => {
    unsubscribersRef.current.forEach((unsub) => unsub())
    unsubscribersRef.current = []
    wsService.disconnect()
    setWsConnected(false)
  }, [])

  /**
   * Load initial data and connect WebSocket
   */
  useEffect(() => {
    loadUnreadCount()
    loadNotifications()
    loadSummary()

    if (autoConnect) {
      connectWebSocket()
    }

    return () => {
      if (autoConnect) {
        disconnectWebSocket()
      }
    }
  }, [autoConnect, connectWebSocket, disconnectWebSocket, loadNotifications, loadSummary, loadUnreadCount])

  /**
   * Refetch notifications when page/type changes
   */
  useEffect(() => {
    loadNotifications()
  }, [currentPage, pageSize, selectedType, loadNotifications])

  return {
    // Data
    notifications,
    unreadCount,
    totalPages,
    totalElements,
    summary,
    loading,
    error,
    wsConnected,

    // Pagination
    currentPage,
    setCurrentPage,
    pageSize,
    setPageSize,

    // Filtering
    selectedType,
    setSelectedType,

    // Actions
    handleMarkAsRead,
    handleMarkAllAsRead,
    handleDeleteNotification,
    refetch: loadNotifications,
    reloadUnreadCount: loadUnreadCount,
    reloadSummary: loadSummary,

    // WebSocket
    connectWebSocket,
    disconnectWebSocket,
    loadNextPage,
  }
}
