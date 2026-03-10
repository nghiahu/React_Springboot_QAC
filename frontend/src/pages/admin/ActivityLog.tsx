import React, { useState, useEffect, useCallback } from 'react'
import { Filter, ArrowUp, ArrowDown, Eye, Clock, CheckCircle, XCircle, Activity, Wifi, WifiOff } from 'lucide-react'
import Pagination from '../../components/Pagination'
import { activityLogApi, type ActivityLog } from '../../apis/activityLog.api'
import { toast } from 'react-hot-toast'

const ActivityTypeBadge: React.FC<{ type: string }> = ({ type }) => {
  const getTypeColor = (type: string) => {
    switch (type) {
      case 'LOGIN':
        return 'bg-green-100 text-green-700'
      case 'LOGOUT':
        return 'bg-red-100 text-red-700'
      case 'REGISTER':
        return 'bg-blue-100 text-blue-700'
      case 'UPDATE_PROFILE':
        return 'bg-purple-100 text-purple-700'
      case 'CREATE_ARTICLE':
      case 'UPDATE_ARTICLE':
      case 'DELETE_ARTICLE':
        return 'bg-indigo-100 text-indigo-700'
      case 'COMMENT':
        return 'bg-yellow-100 text-yellow-700'
      case 'REACTION':
      case 'BOOKMARK':
      case 'FOLLOW':
      case 'UNFOLLOW':
        return 'bg-pink-100 text-pink-700'
      case 'VIEW_ARTICLE':
        return 'bg-cyan-100 text-cyan-700'
      case 'CHANGE_PASSWORD':
      case 'RESET_PASSWORD':
        return 'bg-orange-100 text-orange-700'
      default:
        return 'bg-gray-100 text-gray-700'
    }
  }

  return (
    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getTypeColor(type)}`}>
      {type.replace(/_/g, ' ')}
    </span>
  )
}

const StatusBadge: React.FC<{ status?: string }> = ({ status }) => {
  if (!status || status === 'SUCCESS') {
    return (
      <span className="flex items-center gap-1 w-fit px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700">
        <CheckCircle className="h-3 w-3" />
        SUCCESS
      </span>
    )
  }

  return (
    <span className="flex items-center gap-1 w-fit px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-700">
      <XCircle className="h-3 w-3" />
      {status}
    </span>
  )
}

const ActivityLog: React.FC = () => {
  const [logs, setLogs] = useState<ActivityLog[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedRows, setSelectedRows] = useState<Set<number>>(new Set())
  const [filterQuery, setFilterQuery] = useState('')
  const [activityTypeFilter, setActivityTypeFilter] = useState<string>('all')
  const [sortColumn, setSortColumn] = useState<string>('createdAt')
  const [sortDirection, setSortDirection] = useState<'ASC' | 'DESC'>('DESC')
  const [currentPage, setCurrentPage] = useState(1)
  const [rowsPerPage, setRowsPerPage] = useState(20)
  const [totalPages, setTotalPages] = useState(0)
  const [totalElements, setTotalElements] = useState(0)
  const [isConnected, setIsConnected] = useState(false)

  // State for Modals
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false)
  const [selectedLog, setSelectedLog] = useState<ActivityLog | null>(null)

  const activityTypes = [
    'all',
    'LOGIN',
    'LOGOUT',
    'REGISTER',
    'UPDATE_PROFILE',
    'CREATE_ARTICLE',
    'UPDATE_ARTICLE',
    'DELETE_ARTICLE',
    'COMMENT',
    'REACTION',
    'BOOKMARK',
    'FOLLOW',
    'UNFOLLOW',
    'VIEW_ARTICLE',
    'SHARE_ARTICLE',
    'CHANGE_PASSWORD',
    'RESET_PASSWORD',
    'OTHER'
  ]

  const fetchLogs = useCallback(async () => {
    setLoading(true)
    try {
      const response = await activityLogApi.getAll(currentPage - 1, rowsPerPage)
      const { data } = response.data
      setLogs(data.content)
      setTotalPages(data.totalPages)
      setTotalElements(data.totalElements)
    } catch (error) {
      console.error('Failed to fetch activity logs:', error)
      toast.error('Failed to load activity logs')
    } finally {
      setLoading(false)
    }
  }, [currentPage, rowsPerPage])

  useEffect(() => {
    fetchLogs()
  }, [fetchLogs])

  // SSE connection for real-time updates (optional)
  useEffect(() => {
    const url = `${import.meta.env.VITE_API_URL || 'http://localhost:8080'}/api/v1/activity-logs/stream`
    const eventSource = new EventSource(url)

    eventSource.onopen = () => {
      setIsConnected(true)
    }

    eventSource.onerror = () => {
      setIsConnected(false)
    }

    eventSource.addEventListener('activity', (event: MessageEvent) => {
      try {
        const newLog: ActivityLog = JSON.parse(event.data)
        setLogs((prevLogs) => [newLog, ...prevLogs].slice(0, rowsPerPage))
        setTotalElements((prev) => prev + 1)
      } catch (err) {
        console.error('Error parsing activity log:', err)
      }
    })

    return () => {
      eventSource.close()
    }
  }, [rowsPerPage])

  const handleSort = (column: string) => {
    if (sortColumn === column) {
      setSortDirection(sortDirection === 'ASC' ? 'DESC' : 'ASC')
    } else {
      setSortColumn(column)
      setSortDirection('ASC')
    }
  }

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedRows(new Set(logs.map((log) => log.id)))
    } else {
      setSelectedRows(new Set())
    }
  }

  const handleSelectRow = (id: number, checked: boolean) => {
    const newSelected = new Set(selectedRows)
    if (checked) {
      newSelected.add(id)
    } else {
      newSelected.delete(id)
    }
    setSelectedRows(newSelected)
  }

  const SortIcon: React.FC<{ column: string }> = ({ column }) => {
    if (sortColumn !== column) return null
    return sortDirection === 'ASC' ? (
      <ArrowUp className="h-4 w-4 inline-block ml-1" />
    ) : (
      <ArrowDown className="h-4 w-4 inline-block ml-1" />
    )
  }

  const openDetailModal = (log: ActivityLog) => {
    setSelectedLog(log)
    setIsDetailModalOpen(true)
  }

  // Filter logs based on query and activity type
  const filteredLogs = logs.filter((log) => {
    const matchesQuery =
      !filterQuery ||
      log.username?.toLowerCase().includes(filterQuery.toLowerCase()) ||
      log.fullName?.toLowerCase().includes(filterQuery.toLowerCase()) ||
      log.email?.toLowerCase().includes(filterQuery.toLowerCase()) ||
      log.actionDescription?.toLowerCase().includes(filterQuery.toLowerCase()) ||
      log.ipAddress?.includes(filterQuery)

    const matchesType = activityTypeFilter === 'all' || log.activityType === activityTypeFilter

    return matchesQuery && matchesType
  })

  // Sort filtered logs
  const sortedLogs = [...filteredLogs].sort((a, b) => {
    let aVal: any = a[sortColumn as keyof ActivityLog]
    let bVal: any = b[sortColumn as keyof ActivityLog]

    if (sortColumn === 'createdAt') {
      aVal = new Date(a.createdAt).getTime()
      bVal = new Date(b.createdAt).getTime()
    }

    if (aVal < bVal) return sortDirection === 'ASC' ? -1 : 1
    if (aVal > bVal) return sortDirection === 'ASC' ? 1 : -1
    return 0
  })

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      {/* Title and Description */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Activity Logs</h1>
          <p className="text-gray-500 text-sm">Monitor and track all user activities across the system.</p>
        </div>

        <div className="flex items-center gap-4">
          <div className={`flex items-center gap-2 px-4 py-2 rounded-md ${isConnected ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
            {isConnected ? <Wifi className="h-4 w-4" /> : <WifiOff className="h-4 w-4" />}
            <span className="text-sm font-medium">
              {isConnected ? 'Live' : 'Offline'}
            </span>
          </div>
          <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-900">{totalElements}</div>
              <div className="text-xs text-gray-500 uppercase">Total Logs</div>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3 mb-6 bg-white p-4 rounded-lg shadow-sm border border-gray-100">
        <div className="relative flex-1 max-w-sm">
          <input
            type="text"
            placeholder="Search by user, email, description, or IP..."
            value={filterQuery}
            onChange={(e) => setFilterQuery(e.target.value)}
            className="w-full pl-4 pr-4 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
          />
        </div>

        {/* Activity Type Filter */}
        <div className="relative">
          <select
            value={activityTypeFilter}
            onChange={(e) => setActivityTypeFilter(e.target.value)}
            className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent appearance-none pr-8"
          >
            {activityTypes.map((type) => (
              <option key={type} value={type}>
                {type === 'all' ? 'All Types' : type.replace(/_/g, ' ')}
              </option>
            ))}
          </select>
          <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
            <Filter className="h-4 w-4 text-gray-400" />
          </div>
        </div>

        <div className="h-8 w-px bg-gray-200 mx-2"></div>
        <button
          onClick={() => {
            setFilterQuery('')
            setActivityTypeFilter('all')
          }}
          className="text-sm text-red-600 font-medium hover:text-red-700 transition-colors"
        >
          Clear all filters
        </button>
      </div>

      {/* Table */}
      <div className="bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-4 w-12">
                  <input
                    type="checkbox"
                    checked={selectedRows.size === sortedLogs.length && sortedLogs.length > 0}
                    onChange={(e) => handleSelectAll(e.target.checked)}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                </th>
                <th
                  className="px-6 py-4 text-gray-700 font-semibold cursor-pointer hover:bg-gray-100 transition-colors"
                  onClick={() => handleSort('createdAt')}
                >
                  <div className="flex items-center">
                    Time
                    <SortIcon column="createdAt" />
                  </div>
                </th>
                <th
                  className="px-6 py-4 text-gray-700 font-semibold cursor-pointer hover:bg-gray-100 transition-colors"
                  onClick={() => handleSort('fullName')}
                >
                  <div className="flex items-center">
                    User
                    <SortIcon column="fullName" />
                  </div>
                </th>
                <th className="px-6 py-4 text-gray-700 font-semibold">Activity Type</th>
                <th className="px-6 py-4 text-gray-700 font-semibold">Description</th>
                <th className="px-6 py-4 text-gray-700 font-semibold">IP Address</th>
                <th className="px-6 py-4 text-gray-700 font-semibold">Status</th>
                <th className="px-6 py-4 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {loading ? (
                <tr>
                  <td colSpan={8} className="px-6 py-10 text-center text-gray-500">
                    Loading activity logs...
                  </td>
                </tr>
              ) : sortedLogs.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-6 py-10 text-center text-gray-500">
                    No activity logs found.
                  </td>
                </tr>
              ) : (
                sortedLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-gray-50 transition-colors group">
                    <td className="px-6 py-4">
                      <input
                        type="checkbox"
                        checked={selectedRows.has(log.id)}
                        onChange={(e) => handleSelectRow(log.id, e.target.checked)}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                    </td>
                    <td className="px-6 py-4 text-gray-500 whitespace-nowrap">
                      {new Date(log.createdAt).toLocaleString()}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold text-xs">
                          {log.fullName?.charAt(0) || log.username?.charAt(0) || 'U'}
                        </div>
                        <div>
                          <div className="font-medium text-gray-900">{log.fullName || log.username}</div>
                          <div className="text-xs text-gray-500">{log.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <ActivityTypeBadge type={log.activityType} />
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-gray-600 line-clamp-2 max-w-xs">{log.actionDescription || '-'}</p>
                    </td>
                    <td className="px-6 py-4 text-gray-500 whitespace-nowrap">{log.ipAddress || '-'}</td>
                    <td className="px-6 py-4">
                      <StatusBadge status={log.status} />
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => openDetailModal(log)}
                          className="p-2 hover:bg-gray-100 rounded-md text-gray-500 hover:text-blue-600 transition-all"
                          title="View Details"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="px-6 py-4 border-t border-gray-200 bg-gray-50">
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            rowsPerPage={rowsPerPage}
            onPageChange={setCurrentPage}
            onRowsPerPageChange={setRowsPerPage}
          />
        </div>
      </div>

      {/* Detail Modal */}
      {isDetailModalOpen && selectedLog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl overflow-hidden max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-100 flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900">Activity Log Details</h2>
              <button
                onClick={() => setIsDetailModalOpen(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <XCircle className="h-6 w-6" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase">User</label>
                  <p className="text-gray-900 font-medium">{selectedLog.fullName} (@{selectedLog.username})</p>
                  <p className="text-sm text-gray-500">{selectedLog.email}</p>
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase">Time</label>
                  <p className="text-gray-900">{new Date(selectedLog.createdAt).toLocaleString()}</p>
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase">Activity Type</label>
                <div className="mt-1">
                  <ActivityTypeBadge type={selectedLog.activityType} />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase">Description</label>
                <div className="mt-1 p-3 bg-gray-50 rounded-lg border border-gray-100 text-gray-700">
                  {selectedLog.actionDescription || 'No description'}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase">Status</label>
                  <div className="mt-1">
                    <StatusBadge status={selectedLog.status} />
                  </div>
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase">IP Address</label>
                  <p className="text-gray-900">{selectedLog.ipAddress || '-'}</p>
                </div>
              </div>

              {selectedLog.requestUrl && (
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase">Request</label>
                  <div className="mt-1 p-3 bg-gray-50 rounded-lg border border-gray-100">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs font-medium">
                        {selectedLog.requestMethod || 'GET'}
                      </span>
                      <span className="text-sm text-gray-700 font-mono">{selectedLog.requestUrl}</span>
                    </div>
                  </div>
                </div>
              )}

              {selectedLog.entityType && (
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase">Related Entity</label>
                  <p className="text-gray-900">
                    {selectedLog.entityType} {selectedLog.entityId ? `(ID: ${selectedLog.entityId})` : ''}
                  </p>
                </div>
              )}

              {selectedLog.errorMessage && (
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase">Error Message</label>
                  <div className="mt-1 p-3 bg-red-50 rounded-lg border border-red-100 text-red-700">
                    {selectedLog.errorMessage}
                  </div>
                </div>
              )}

              {selectedLog.userAgent && (
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase">User Agent</label>
                  <p className="text-sm text-gray-600 font-mono break-all">{selectedLog.userAgent}</p>
                </div>
              )}
            </div>
            <div className="p-6 bg-gray-50 border-t border-gray-100 flex justify-end">
              <button
                onClick={() => setIsDetailModalOpen(false)}
                className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-200 rounded-md transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default ActivityLog
