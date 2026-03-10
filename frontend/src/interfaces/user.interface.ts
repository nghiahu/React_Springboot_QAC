export type StatusUser = 'ACTIVE' | 'INACTIVE' | 'DELETED'

export interface UserResponse {
    id: number
    fullName: string
    username: string
    email: string
    avatarUrl?: string
    bio?: string
    roles: string[]
    status: StatusUser
    createdAt: string
    updatedAt: string
}
export interface PaginationMeta {
    page: number
    size: number
    totalElements: number
    totalPages: number
}
export interface ResponseWrapper<T> {
    code: number
    status: string
    data: T
    meta?: PaginationMeta
}
export interface UserQueryParams {
    keyword?: string
    status?: StatusUser
    role?: string
    page?: number
    size?: number
    sortBy?: string
    direction?: 'asc' | 'desc'
}

export interface UpdateUserRequest {
    fullName: string
    username: string
    bio?: string
    roles: string[]
}
