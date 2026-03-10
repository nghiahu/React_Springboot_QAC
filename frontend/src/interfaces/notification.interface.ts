export type NotificationType = 'ARTICLE' | 'COMMENT' | 'USER' | 'SYSTEM' | 'WARNING'

export interface Notification {
  id: number
  senderId?: number
  senderUsername?: string
  receiverId?: number
  receiverUsername?: string
  message: string
  actionLink?: string
  type: NotificationType | string
  status: boolean
  createdAt: string
}

export interface PageResponse<T> {
  content: T[]
  totalPages: number
  totalElements: number
  currentPage: number
  size: number
}

export interface NotificationSummary {
  type: NotificationType | string
  total: number
}
