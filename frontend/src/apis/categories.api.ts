import api from '../services/api'
import type { CategoryRequest, CategoryResponse } from '../interfaces/category.interface'

type ResponseWrapper<T> = {
  code: number
  status: string
  message?: string
  data: T
  timestamp?: string
}

export const getAllCategoriesList = async (): Promise<CategoryResponse[]> => {
  const res = await api.get<ResponseWrapper<CategoryResponse[]>>('/categories/all')
  return res.data.data
}

export const getCategories = async (params?: { page?: number; size?: number; search?: string; sortBy?: string; sortDir?: string }) => {
  const res = await api.get<ResponseWrapper<{ content: CategoryResponse[]; totalPages: number; totalElements: number; number: number; size: number }>>('/categories', { params })
  return res.data.data
}

export const getCategoryById = async (id: number): Promise<CategoryResponse> => {
  const res = await api.get<ResponseWrapper<CategoryResponse>>(`/categories/${id}`)
  return res.data.data
}

export const createCategory = async (payload: CategoryRequest): Promise<CategoryResponse> => {
  const res = await api.post<ResponseWrapper<CategoryResponse>>('/categories', payload)
  return res.data.data
}

export const updateCategory = async (id: number, payload: CategoryRequest): Promise<CategoryResponse> => {
  const res = await api.put<ResponseWrapper<CategoryResponse>>(`/categories/${id}`, payload)
  return res.data.data
}

export const deleteCategory = async (id: number): Promise<string> => {
  const res = await api.delete<ResponseWrapper<string>>(`/categories/${id}`)
  return res.data.data
}
