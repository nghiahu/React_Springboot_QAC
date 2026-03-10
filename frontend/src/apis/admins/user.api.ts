import api from "../../services/api"
import type { AxiosResponse } from "axios"

import { UserResponse, UserQueryParams, ResponseWrapper, UpdateUserRequest } from "../../interfaces/user.interface"

export const getUsers = async (
    params: UserQueryParams
): Promise<ResponseWrapper<UserResponse[]>> => {

    const res: AxiosResponse<ResponseWrapper<UserResponse[]>> =
        await api.get("/users", { params })

    return res.data
}

export const getUserProfile = async (): Promise<ResponseWrapper<UserResponse>> => {
    const res: AxiosResponse<ResponseWrapper<UserResponse>> =
        await api.get("/users/profile")
    
    return res.data
}

console.log("BASE URL:", api.defaults.baseURL)

export const getUserById = async (id: string | number): Promise<ResponseWrapper<UserResponse>> => {
    const res: AxiosResponse<ResponseWrapper<UserResponse>> =
        await api.get(`/users/detail/${id}`)
    
    return res.data
}

export const blockUser = async (id: string | number): Promise<ResponseWrapper<null>> => {
    const res: AxiosResponse<ResponseWrapper<null>> =
        await api.put(`/users/block/${id}`)

    return res.data
}

export const deleteUser = async (id: string | number): Promise<ResponseWrapper<null>> => {
    const res: AxiosResponse<ResponseWrapper<null>> =
        await api.delete(`/users/${id}`)

    return res.data
}

export const updateUser = async (id: string | number, data: UpdateUserRequest): Promise<any> => {
    const res: AxiosResponse<any> =
        await api.put(`/users/${id}`, data)

    return res.data
}

export const importUsers = async (formData: FormData) => {
  const res = await api.post("/users/import", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
  return res.data;
};

export const exportUsers = async () => {
    const res = await api.get("/users/export", {
      responseType: "blob"
    })
    return res.data
}
