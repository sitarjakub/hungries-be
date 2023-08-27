import jwt from "jsonwebtoken"
import UserModel from "../models/user.model"

export const getUserFromToken = async (token: string) => {
    const { JWT_SECRET_KEY } = process.env

    if (JWT_SECRET_KEY === undefined) {
        return null
    }else{
        try{
            const decodedToken: any = jwt.verify(token, JWT_SECRET_KEY)
            if(!decodedToken.userId) return null
            else {
                return await UserModel.findById(decodedToken.userId)
            }
        }catch(e) {
            return null
        }
    }
}

export const createTokens = (userId: string) => {
    const { JWT_SECRET_KEY } = process.env

    if (JWT_SECRET_KEY === undefined) {
        return null
    }else{
        const accessToken = jwt.sign(
            {
                userId,
                type: "ACCESS"
            },
            JWT_SECRET_KEY,
            {
                expiresIn: '10min'
            }
        );
        const refreshToken = jwt.sign(
            {
                userId,
                type: "REFRESH"
            },
            JWT_SECRET_KEY,
            {
                expiresIn: '30min'
            }
        );

        return { accessToken, refreshToken }
    }
}

export const refreshTokens = (refreshToken: string) => {
    const { JWT_SECRET_KEY } = process.env
    
    if (JWT_SECRET_KEY === undefined) {
        return null
    }else{
        try{
            const decodedToken: any = jwt.verify(refreshToken, JWT_SECRET_KEY)
            if(!decodedToken.userId || decodedToken.type !== "REFRESH") return null
            else {
                return createTokens(decodedToken.userId)
            }
        }catch(e) {
            return null
        }
    }
}