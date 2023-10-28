import jwt from 'jsonwebtoken'
import UserModel from '../models/user.model'
import { IDecodedToken, TokenType } from './token.interface'

export const TokenService = {
    getUserFromToken: async (token: string) => {
        const { JWT_SECRET_KEY } = process.env

        if (JWT_SECRET_KEY === undefined) {
            return null
        } else {
            try {
                const decodedToken = jwt.verify(
                    token,
                    JWT_SECRET_KEY
                ) as IDecodedToken
                if (!decodedToken.userId) return null
                else {
                    return await UserModel.findById(decodedToken.userId)
                }
            } catch (e) {
                return null
            }
        }
    },
    createTokens: (userId: string) => {
        const { JWT_SECRET_KEY } = process.env

        if (JWT_SECRET_KEY === undefined) {
            return null
        } else {
            const accessExp = new Date().getTime() + 1000 * 60 * 10 // 10 mins
            const accessToken = jwt.sign(
                {
                    userId,
                    type: TokenType.access,
                    exp: accessExp,
                },
                JWT_SECRET_KEY
            )

            const refreshExp = new Date().getTime() + 1000 * 60 * 30 // 30 mins
            const refreshToken = jwt.sign(
                {
                    userId,
                    type: TokenType.refresh,
                },
                JWT_SECRET_KEY,
                {
                    expiresIn: '30min',
                }
            )

            return {
                accessToken: {
                    token: accessToken,
                    expiration: accessExp,
                },
                refreshToken: {
                    token: refreshToken,
                    expiration: refreshExp,
                },
            }
        }
    },
    refreshTokens: (refreshToken: string) => {
        const { JWT_SECRET_KEY } = process.env

        if (JWT_SECRET_KEY === undefined) {
            return null
        } else {
            try {
                const decodedToken = jwt.verify(
                    refreshToken,
                    JWT_SECRET_KEY
                ) as IDecodedToken
                if (!decodedToken.userId || decodedToken.type !== 'REFRESH')
                    return null
                else {
                    return TokenService.createTokens(decodedToken.userId)
                }
            } catch (e) {
                return null
            }
        }
    },
}
