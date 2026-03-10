import { BannedKeyword } from "../../interfaces/bannedKeyword.interface"
import api from "../../services/api"

export const bannedKeywordApi = async () => {
    const res = await api.get('/admin/banned-keywords')
    return res.data
}

export const addBannedKeywordApi = async (data: BannedKeyword) => {
    const res = await api.post('/admin/banned-keywords', data)
    return res.data
}

export const updateBannedKeywordApi = async (id: number, data: BannedKeyword) => {
    const res = await api.put(`/admin/banned-keywords/${id}`, data)
    return res.data
}

export const deleteBannedKeywordApi = async (id: number) => {
    const res = await api.delete(`/admin/banned-keywords/${id}`)
    return res.data
}