export type StatusRolePermission = 'PENDING' | 'APPROVED' | 'REJECTED'

export interface RolePermission {
  id?: number
  roleName: string
  text: string
  status: StatusRolePermission
  createdDate?: string

  userId?: number
  username?: string
  fullName?: string
}
