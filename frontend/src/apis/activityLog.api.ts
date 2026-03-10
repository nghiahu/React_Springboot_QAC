import api from '../services/api'

export interface ActivityLog {
  id: number
  userId: number
  username: string
  fullName: string
  email: string
  activityType: string
  actionDescription: string
  ipAddress?: string
  userAgent?: string
  entityType?: string
  entityId?: number
  requestUrl?: string
  requestMethod?: string
  status?: string
  errorMessage?: string
  createdAt: string
}

export const activityLogApi = {
  getAll: (page = 0, size = 20) => 
    api.get('/activity-logs', { params: { page, size } }),
  
  getRecent: (limit = 50) => 
    api.get('/activity-logs/recent', { params: { limit } }),
  
  getByUser: (userId: number) => 
    api.get(`/activity-logs/user/${userId}`),
  
  getByType: (activityType: string) => 
    api.get(`/activity-logs/type/${activityType}`),
  
  stream: () => {
    const url = `${import.meta.env.VITE_API_URL || 'http://localhost:8080'}/api/v1/activity-logs/stream`
    return new EventSource(url)
  }
}

