import api from "../services/api"
import type { AxiosResponse } from "axios"
import {
  Notification,
  NotificationSummary,
  NotificationType,
  PageResponse
} from "../interfaces/notification.interface"

export const countUnreadNotifications = async (adminId?: number): Promise<number> => {
  const res = await api.get("/notification/unread-count")
  return res.data?.data ?? res.data ?? 0
}


export const getNotifications = async (
  page = 0,
  size = 10,
  adminId?: number
): Promise<PageResponse<Notification>> => {
  const res = await api.get("/notification", {
    params: { page, size }
  })
  return res.data?.data ?? res.data ?? { content: [], totalPages: 0 }
}

export const getNotificationsByType = async (
  type: NotificationType | string,
  page = 0,
  size = 10,
  adminId?: number
): Promise<PageResponse<Notification>> => {
  const res = await api.get(`/notification/type/${type}`, {
    params: { page, size }
  })
  return res.data?.data ?? res.data ?? { content: [], totalPages: 0 }
}


export const getNotificationSummary = async (adminId?: number): Promise<NotificationSummary[]> => {
  const res = await api.get("/notification/summary")
  return res.data?.data ?? res.data ?? []
}


export const markNotificationAsRead = async (
  notificationId: number
) => {
  const res = await api.patch(`/notification/${notificationId}/read`)
  return res.data
}

export const markAllNotificationsAsRead = async (adminId?: number) => {
  const res = await api.patch("/notification/read-all")
  return res.data
}

export const deleteNotification = async (notificationId: number) => {
  const res = await api.delete(`/notification/${notificationId}/delete`)
  return res.data
}

