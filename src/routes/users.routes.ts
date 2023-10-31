import express from 'express'
import UserModel from '../models/user.model'
import bcrypt from 'bcrypt'
import { TokenService } from '../services/token.service'
import multer from 'multer'
import path from 'path'
import { AuthMiddleware } from '../middleware/auth.middleware'
import fs from 'fs'

const router = express.Router()
const upload = multer()

router.get('/whoami', async (req, res) => {
    const { authorization } = req.headers

    if (authorization) {
        const user = await TokenService.getUserFromToken(
            authorization.split(' ')[1]
        )
        if (!user) res.status(505).json({ message: 'User not found' })
        else
            res.json({
                id: user._id,
                displayName: user.displayName,
                email: user.email,
                profilePic: user.profilePic,
                posts: user.posts,
            })
    } else res.status(401).json({ message: 'Token required' })
})

router.post('/refresh-tokens', async (req, res) => {
    const { refreshToken } = req.body

    if (refreshToken) {
        const tokens = TokenService.refreshTokens(refreshToken)
        if (!tokens)
            res.status(505).json({ message: 'Error during refreshing tokens' })
        else {
            const { accessToken } = tokens
            const newRefreshToken = tokens.refreshToken

            res.json({
                accessToken,
                refreshToken: newRefreshToken,
            })
        }
    } else res.status(401).json({ message: 'Token required' })
})

router.post('/login', async (req, res) => {
    const { email, password } = req.body

    if (email && password) {
        const user = await UserModel.findOne({ email })
        if (!user || !bcrypt.compareSync(password, user?.password))
            res.status(401).json({ message: 'Invalid credentials' })
        else {
            const tokens = TokenService.createTokens(user._id.toString())

            if (!tokens)
                res.status(505).json({
                    message: 'Error occured during creating the tokens',
                })
            else {
                const { accessToken, refreshToken } = tokens
                res.json({
                    user: {
                        id: user._id,
                        displayName: user.displayName,
                        email: user.email,
                        profilePic: user.profilePic,
                        posts: user.posts,
                    },
                    accessToken,
                    refreshToken,
                })
            }
        }
    }
})

router.post('/register', async (req, res) => {
    const { displayName, email, password, profilePic } = req.body

    if (displayName && email && password) {
        const user = await UserModel.findOne({ email })
        if (user) res.status(400).json({ message: 'Email already registered' })
        else {
            const SALT_ROUNDS = 10
            bcrypt
                .hash(password, SALT_ROUNDS)
                .then((hash) => {
                    const newUser = new UserModel({
                        ...(profilePic && { profilePic: profilePic }),
                        displayName,
                        email,
                        password: hash,
                        posts: [],
                    })
                    newUser
                        .save()
                        .then((user) => {
                            const tokens = TokenService.createTokens(
                                user._id.toString()
                            )

                            if (!tokens)
                                res.status(505).json({
                                    message:
                                        'Error occured during creating the tokens',
                                })
                            else {
                                const { accessToken, refreshToken } = tokens
                                res.json({
                                    accessToken,
                                    refreshToken,
                                    user: {
                                        id: user._id,
                                        displayName: user.displayName,
                                        email: user.email,
                                        profilePic: user.profilePic,
                                        posts: user.posts,
                                    },
                                })
                            }
                        })
                        .catch((err) => {
                            res.status(505).json({ message: err })
                        })
                })
                .catch((err) => {
                    res.status(505).json({ message: err })
                })
        }
    } else
        res.status(400).json({
            message: 'Display name, email and password required',
        })
})

router.get('/:id/profile-picture', (req, res) => {
    UserModel.findById(req.params.id)
        .then((user) => {
            if (user && user.profilePic) {
                res.sendFile(user.profilePic)
            } else {
                res.status(404).json({ message: 'Image not found' })
            }
        })
        .catch((err) =>
            res.status(500).json({ message: err.message ?? 'User not found' })
        )
})

router.use(AuthMiddleware)
router.post('/:id/profile-picture', upload.single('upload'), (req, res) => {
    const userId = res.locals.userId
    const profilePic = req.file
    if (req.params.id === userId && profilePic) {
        fs.writeFile(
            path.join(
                __dirname,
                `../../public/storage/users/${userId}.${profilePic.originalname
                    .split('.')
                    .at(-1)}`
            ),
            profilePic.buffer,
            (err) => {
                if (err)
                    return res
                        .status(500)
                        .json({ message: 'Error occurred when saving file' })
                else {
                    UserModel.findByIdAndUpdate(
                        userId,
                        {
                            profilePic: path.join(
                                __dirname,
                                `../../public/storage/users/${userId}.${profilePic.originalname
                                    .split('.')
                                    .at(-1)}`
                            ),
                        },
                        { new: true }
                    )
                        .then((newUser) => {
                            res.json(newUser)
                        })
                        .catch((err) => {
                            res.json({
                                message:
                                    err.message ??
                                    'Error while saving photo location',
                            })
                        })
                }
            }
        )
    } else res.status(400).json({ message: 'Profile picture or token missing' })
})

export default router
