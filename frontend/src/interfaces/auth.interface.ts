export interface RegisterForm {
    fullName: string;
    email: string;
    password: string;
}

export interface LoginForm {
    // Accept either `email` or `login` (backend expects `login`), both optional but one should be provided
    email?: string;
    login?: string;
    password: string;
}

export interface SocialLoginForm {
    code: string;
    redirectUri: string;
}

export interface LoginResponse {
    accessToken: string;
    userId: number;
    username: string;
    email: string;
    fullName: string;
    avatarUrl: string;
    status: boolean;
    provider: string;
    roles: string[];
}