import api from '../services/api'

export interface CommentResponseDTO {
  id: number
  articleId: number
  articleTitle: string
  userId: number
  username: string
  fullName: string
  content: string
  isHidden: boolean
  hiddenReason?: string
  hiddenBy?: string // SYSTEM_SPAM, SYSTEM_BANNED_KEYWORD, ADMIN
  hiddenAt?: string
  createdAt: string
  replies?: CommentResponseDTO[]
}

export interface CommentParams {
  page?: number
  size?: number
  sortBy?: string
  sortDir?: 'ASC' | 'DESC'
  keyword?: string
  articleId?: number
  userId?: number
  startDate?: string
  endDate?: string
  isHidden?: boolean
  hidden?: boolean
}

export const commentsApi = {
  getAdminComments: (params: CommentParams) =>
    api.get('/admin/comments/advanced-filter', { params }),

  toggleHidden: (id: number, reason?: string) =>
    api.patch(`/admin/comments/${id}/toggle-hidden`, reason ? { reason } : {}),

  deleteComment: (id: number) =>
    api.delete(`/admin/comments/${id}`),
    
  createComment: (data: { articleId: number, content: string, parentId?: number }) =>
    api.post('/user/comments', data)
}

