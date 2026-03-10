import React, { useState, useEffect } from 'react'
import { Bell, Trash2, CheckCircle, Loader, AlertCircle, Wifi, WifiOff } from 'lucide-react'
import { useNotifications } from '../../hooks/useNotifications'
import { Notification } from '../../interfaces/notification.interface'

const Notifications: React.FC = () => {
  const {
    notifications,
    unreadCount,
    totalPages,
    summary,
    loading,
    error,
    wsConnected,
    currentPage,
    setCurrentPage,
    pageSize,
    setPageSize,
    selectedType,
    setSelectedType,
    handleMarkAsRead,
    handleMarkAllAsRead,
    handleDeleteNotification,
    refetch,
    loadNextPage,
  } = useNotifications({
    adminId: undefined,
    autoConnect: true,
    page: 0,
    size: 10,
  })

  const [filter, setFilter] = useState<'all' | 'unread'>('all')
  const [toDelete, setToDelete] = useState<Notification | null>(null)
  const [toastVisible, setToastVisible] = useState(false)
  const [toastMessage, setToastMessage] = useState<string | null>(null)
  const [toastTimer, setToastTimer] = useState<number | null>(null)
  const [deleting, setDeleting] = useState(false)

  const filteredNotifications = notifications.filter((notif) => {
    if (filter === 'unread') return !notif.status
    return true
  })

  const requestDelete = (id: number) => {
    const notif = notifications.find((n) => n.id === id) || null
    setToDelete(notif)
  }

  const confirmDelete = () => {
    if (!toDelete) return
    setDeleting(true)
    
    handleDeleteNotification(toDelete.id)
      .then(() => {
        setToastMessage(`Đã xóa: ${toDelete.senderUsername || 'Thông báo'}`)
        setToastVisible(true)
        setToDelete(null)

        const id = window.setTimeout(() => {
          setToastVisible(false)
          setToastMessage(null)
          setToastTimer(null)
        }, 3000)
        setToastTimer(id)
      })
      .catch((err) => {
        console.error('Delete failed:', err)
        setToastMessage('Xóa thông báo thất bại')
        setToastVisible(true)
        setToDelete(null)
      })
      .finally(() => {
        setDeleting(false)
      })
  }

  const cancelDelete = () => setToDelete(null)

  useEffect(() => {
    return () => {
      if (toastTimer) clearTimeout(toastTimer)
    }
  }, [toastTimer])

  const getTypeColor = (type: string) => {
    const typeMap: Record<string, string> = {
      ARTICLE: 'bg-blue-50 border-blue-200',
      COMMENT: 'bg-purple-50 border-purple-200',
      USER: 'bg-green-50 border-green-200',
      WARNING: 'bg-yellow-50 border-yellow-200',
      SYSTEM: 'bg-gray-50 border-gray-200',
    }
    return typeMap[type] || 'bg-gray-50 border-gray-200'
  }

  const getTypeTextColor = (type: string) => {
    const typeMap: Record<string, string> = {
      ARTICLE: 'text-blue-700',
      COMMENT: 'text-purple-700',
      USER: 'text-green-700',
      WARNING: 'text-yellow-700',
      SYSTEM: 'text-gray-700',
    }
    return typeMap[type] || 'text-gray-700'
  }

  const getTypeBadgeColor = (type: string) => {
    const typeMap: Record<string, string> = {
      ARTICLE: 'bg-blue-100 text-blue-800',
      COMMENT: 'bg-purple-100 text-purple-800',
      USER: 'bg-green-100 text-green-800',
      WARNING: 'bg-yellow-100 text-yellow-800',
      SYSTEM: 'bg-gray-100 text-gray-800',
    }
    return typeMap[type] || 'bg-gray-100 text-gray-800'
  }

  const typeLabels: Record<string, string> = {
    ARTICLE: 'Bài viết',
    NEW_ARTICLE: 'Bài Viết mới',
    COMMENT: 'Bình luận',
    USER: 'Người dùng',
    WARNING: 'Cảnh báo',
    SYSTEM: 'Hệ thống',
  }

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp)
    const now = new Date()
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000)

    if (diffInSeconds < 60) return 'Vừa xong'
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} phút trước`
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} giờ trước`
    return date.toLocaleDateString('vi-VN')
  }

  return (
    <div className="py-6 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <Bell className="h-8 w-8 text-blue-600" />
            <h1 className="text-3xl font-bold text-gray-900">Thông báo</h1>
          </div>
        </div>
        <p className="text-gray-600">Quản lý và xem tất cả thông báo của bạn</p>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
          <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
          <div>
            <h3 className="font-semibold text-red-900">Lỗi</h3>
            <p className="text-red-700 text-sm">{error}</p>
            <button
              onClick={refetch}
              className="mt-2 text-sm font-medium text-red-600 hover:text-red-700 underline"
            >
              Thử lại
            </button>
          </div>
        </div>
      )}

      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex gap-4 border-b border-gray-200">
            <button
              onClick={() => setFilter('all')}
              className={`pb-3 px-1 font-medium transition-colors ${
                filter === 'all'
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Tất cả ({notifications.length})
            </button>
            <button
              onClick={() => setFilter('unread')}
              className={`pb-3 px-1 font-medium transition-colors ${
                filter === 'unread'
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Chưa đọc ({unreadCount})
            </button>
          </div>
          {unreadCount > 0 && (
            <button
              onClick={handleMarkAllAsRead}
              className="text-sm font-medium text-blue-600 hover:text-blue-700 underline"
            >
              Đánh dấu tất cả đã đọc
            </button>
          )}
        </div>

        {summary.length > 0 && (
          <div className="flex gap-2 flex-wrap">
            <button
              onClick={() => setSelectedType(null)}
              className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                selectedType === null
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Tất cả
            </button>
            {summary.map((item) => (
              <button
                key={item.type}
                onClick={() => setSelectedType(item.type)}
                className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                  selectedType === item.type
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {typeLabels[item.type] || item.type} ({item.total})
              </button>
            ))}
          </div>
        )}
      </div>

      {loading && (
        <div className="text-center py-12">
          <Loader className="h-12 w-12 text-gray-400 mx-auto mb-4 animate-spin" />
          <p className="text-gray-500 text-lg">Đang tải thông báo...</p>
        </div>
      )}

      {!loading && (
        <div className="space-y-3">
          {filteredNotifications.length === 0 ? (
            <div className="text-center py-12">
              <Bell className="h-12 w-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500 text-lg">
                {filter === 'unread' ? 'Không có thông báo chưa đọc' : 'Không có thông báo'}
              </p>
            </div>
          ) : (
            filteredNotifications.map((notif) => (
              <div
                key={notif.id}
                className={`flex items-start justify-between p-4 border rounded-lg transition-all ${getTypeColor(
                  notif.type
                )} ${!notif.status ? 'shadow-sm ring-1 ring-blue-300' : ''}`}
              >
                {/* <div className="flex-1">
                  <div className="flex items-center gap-3">
                    <h3 className={`font-semibold ${getTypeTextColor(notif.type)}`}>
                      {notif.senderUsername ? `${notif.senderUsername}` : 'Thông báo'}
                    </h3>
                    {!notif.status && (
                      <span className="inline-block h-2 w-2 bg-blue-600 rounded-full"></span>
                    )}
                    <span className={`text-xs font-medium px-2 py-1 rounded ${getTypeBadgeColor(notif.type)}`}>
                      {typeLabels[notif.type] || notif.type}
                    </span>
                  </div>
                  <p className="text-gray-700 mt-1">{notif.message}</p>
                  <p className="text-sm text-gray-500 mt-2">{formatTime(notif.createdAt)}</p>
                </div> */}
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      {!notif.status && (
                        <span className="inline-block h-2 w-2 bg-blue-600 rounded-full"></span>
                      )}
                      <span className={`text-xs font-medium px-2 py-1 rounded ${getTypeBadgeColor(notif.type)}`}>
                        {typeLabels[notif.type] || notif.type}
                      </span>
                    </div>
                    <p>
                      {notif.senderUsername ? (
                        <>
                          <span className={`font-semibold ${getTypeTextColor(notif.type)}`}>
                            {notif.senderUsername}
                          </span>
                          <span className="text-gray-700 ml-2">{notif.message}</span>
                        </>
                      ) : (
                        <span className="text-gray-700">{notif.message}</span>
                      )}
                    </p>
                    <p className="text-sm text-gray-500 mt-2">{formatTime(notif.createdAt)}</p>
                  </div>
                <div className="flex items-center gap-2 ml-4 flex-shrink-0">
                  {!notif.status && (
                    <button
                      onClick={() => handleMarkAsRead(notif.id)}
                      className="p-2 hover:bg-gray-200 rounded-md transition-colors"
                      title="Đánh dấu đã đọc"
                    >
                      <CheckCircle className="h-5 w-5 text-gray-600 hover:text-green-600" />
                    </button>
                  )}
                  <button
                    onClick={() => requestDelete(notif.id)}
                    className="p-2 hover:bg-gray-200 rounded-md transition-colors"
                    title="Xóa"
                  >
                    <Trash2 className="h-5 w-5 text-red-600 hover:text-red-700" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Pagination */}
      {!loading && totalPages > 1 && (
        <div className="mt-6 flex items-center justify-center gap-2">
          <button
            onClick={() => setCurrentPage(Math.max(0, currentPage - 1))}
            disabled={currentPage === 0}
            className="px-4 py-2 rounded-md bg-gray-100 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Trước
          </button>
          <span className="text-sm text-gray-600">
            Trang {currentPage + 1} / {totalPages}
          </span>
          <button
            onClick={() => setCurrentPage(Math.min(totalPages - 1, currentPage + 1))}
            disabled={currentPage === totalPages - 1}
            className="px-4 py-2 rounded-md bg-gray-100 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Sau
          </button>
        </div>
      )}

      {/* Load more (append next page) */}
      {!loading && totalPages > 1 && currentPage < totalPages - 1 && (
        <div className="mt-6 flex items-center justify-center">
          <button
            onClick={() => loadNextPage && loadNextPage()}
            className="px-6 py-2 rounded-md bg-blue-600 text-white hover:bg-blue-700"
          >
            Xem thêm
          </button>
        </div>
      )}

      {/* Confirm Delete Modal */}
      {toDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/40" onClick={cancelDelete}></div>
          <div className="relative bg-white rounded-lg shadow-lg w-full max-w-md mx-4 p-6">
            <h3 className="text-lg font-semibold mb-2">Xác nhận xóa</h3>
            <p className="text-gray-600 mb-4">Bạn có chắc muốn xóa thông báo này?</p>
            <p className="font-medium text-sm">{toDelete.message}</p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={cancelDelete}
                disabled={deleting}
                className="px-4 py-2 rounded-md bg-gray-100 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Hủy
              </button>
              <button
                onClick={confirmDelete}
                disabled={deleting}
                className="px-4 py-2 rounded-md bg-red-600 text-white hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                {deleting && <Loader className="h-4 w-4 animate-spin" />}
                Xóa
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Small transient toast (no undo) */}
      {toastVisible && toastMessage && (
        <div className="fixed right-6 bottom-6 z-50">
          <div className="bg-white shadow-md rounded-md px-4 py-3 text-sm border border-gray-200">
            <div className="text-sm text-gray-800">{toastMessage}</div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Notifications
