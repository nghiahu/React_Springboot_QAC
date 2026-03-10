import { useCallback, useEffect, useState } from "react"
import { getUsers } from "../apis/admins/user.api"
import { UserResponse, UserQueryParams, PaginationMeta } from "../interfaces/user.interface"

export const useUsers = (initialParams?: UserQueryParams) => {

    const [users, setUsers] = useState<UserResponse[]>([])
    const [meta, setMeta] = useState<PaginationMeta | null>(null)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)

    const [params, setParams] = useState<UserQueryParams>({
        page: 0,
        size: 10,
        sortBy: "createdAt",
        direction: "desc",
        ...initialParams
    })

    const fetchUsers = useCallback(async () => {
        try {
            setLoading(true)
            setError(null)

            const res = await getUsers(params)
            setUsers(res.data)
            setMeta(res.meta ?? null)
        } catch (err: any) {
            setError(err?.response?.data?.message || "Không thể tải danh sách user")
        } finally {
            setLoading(false)
        }
    }, [params])

    useEffect(() => {
        fetchUsers()
    }, [fetchUsers])


    const searchUsers = (keyword: string) => {
        setParams(prev => ({
            ...prev,
            keyword,
            page: 0
        }))
    }

    const filterUsers = (filters: Partial<UserQueryParams>) => {
        setParams(prev => ({
            ...prev,
            ...filters,
            page: 0
        }))
    }

    const changePage = (page: number) => {
        setParams(prev => ({
            ...prev,
            page
        }))
    }

    const changePageSize = (size: number) => {
        setParams(prev => ({
            ...prev,
            size,
            page: 0
        }))
    }

    const reload = () => fetchUsers()

    return {
        users,
        meta,
        loading,
        error,
        params,

        searchUsers,
        filterUsers,
        changePage,
        changePageSize,
        reload
    }
}
