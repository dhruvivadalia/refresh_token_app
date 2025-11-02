export interface LoginDto {
    user_Phone: string,
    user_Password: string
}

export interface LoginInterface {
    user_phone: string,
    accessToken: string,
    accessExpiresAt: string,
    refreshToken: string,
    refreshExpiresAt: string
}

export interface RefreshTokenInterface {
    accessToken: string
    accessExpiresAt: string
    refreshToken: string
    refreshExpiresAt: string
}