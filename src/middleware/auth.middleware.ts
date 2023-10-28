import { NextFunction, Request, Response } from 'express'
import jwt from 'jsonwebtoken'
import { IDecodedToken, TokenType } from '../services/token.interface'

export const AuthMiddleware = (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    if (req.method === 'GET') return next()
    try {
        const { JWT_SECRET_KEY } = process.env
        if (JWT_SECRET_KEY) {
            const { authorization } = req.headers
            if (authorization) {
                const token = authorization.split(' ')[1]
                const decodedToken = jwt.verify(
                    token,
                    JWT_SECRET_KEY
                ) as IDecodedToken

                const { userId, type, exp } = decodedToken
                const currentTime = new Date().getTime()

                if (userId && type === TokenType.access && exp) {
                    if (currentTime < exp) {
                        res.locals.userId = userId
                        next()
                    } else {
                        res.status(401).json({ message: 'Expired token' })
                    }
                } else {
                    res.status(401).json({ message: 'Invalid request' })
                }
            } else {
                res.status(401).json({ message: 'Token required' })
            }
        } else {
            res.status(500).json({ message: 'Server error' })
        }
    } catch (err) {
        res.status(401).json({ message: err ?? 'Invalid request' })
    }
}
