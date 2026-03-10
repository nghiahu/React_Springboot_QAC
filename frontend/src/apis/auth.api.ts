import { LoginForm, RegisterForm, SocialLoginForm, LoginResponse } from "../interfaces/auth.interface"
import api from "../services/api"
import type { AxiosResponse } from 'axios'

export const register = async (registerRes: RegisterForm) => {
    const res = await api.post('/auth/register', registerRes)
    return res.data
}

export const login = async (loginRes: LoginForm) => {
    const res = await api.post('/auth/login', loginRes)
    return res.data
}

export const loginAdmin = async (loginRes: LoginForm): Promise<AxiosResponse<any>> => {
    const payload = { login: (loginRes as any).email || (loginRes as any).login, password: loginRes.password }
    const res = await api.post('/auth/login', payload)
    return res
}

export const socialLogin = async (socialLoginForm: SocialLoginForm, provider: String) => {
    const res = await api.post(`/auth/${provider}`, socialLoginForm)
    return res.data
}