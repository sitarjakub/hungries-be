import express from "express"
import UserModel from "../models/user.model"
import bcrypt from "bcrypt"
import { createTokens, getUserFromToken, refreshTokens } from "../controllers/auth-controller"

const router = express.Router()

router.get('/whoami', async (req, res) => {
    const { accessToken } = req.cookies

    if (accessToken){
        const user = await getUserFromToken(accessToken)
        if (!user) res.status(505).json({ message: "User not found" })
        else res.json({ user })
    }else res.status(401).json({ message: "Token required" })
})

router.get('/refresh', async (req, res) => {
    const { refreshToken } = req.cookies

    if (refreshToken){
        const tokens = refreshTokens(refreshToken)
        if (!tokens) res.status(505).json({ message: "Error during refreshing tokens" })
        else {
            const { accessToken } = tokens
            const newRefreshToken = tokens.refreshToken

            res.cookie("accessToken", accessToken, {
                secure: false,
                maxAge: 10 * 60 * 1000 // 10 mins
            })
            res.cookie("refreshToken", newRefreshToken, {
                secure: false,
                maxAge: 30 * 60 * 1000 // 30 mins
            })
            res.json({ accessToken, newRefreshToken })
        }
    }else res.status(401).json({ message: "Token required" })
})

router.post('/login', async (req, res) => {
    const { email, password } = req.body

    if (email && password) {
        const user = await UserModel.findOne({ email })
        if (!user || !bcrypt.compareSync(password, user?.password)) res.status(401).json({ message: "Invalid credentials" })
        else{
            const tokens = createTokens(user._id.toString())

            if (!tokens) res.status(505).json({ message: "Error occured during creating the tokens" })
            else {
                const { accessToken, refreshToken } = tokens
                
                res.cookie("accessToken", accessToken, {
                    secure: false,
                    maxAge: 0.5 * 60 * 1000 // 10 mins
                })
                res.cookie("refreshToken", refreshToken, {
                    secure: false,
                    maxAge: 30 * 60 * 1000 // 30 mins
                })
                res.json({ user, accessToken, refreshToken })
            }

        }
    }
})

router.post('/register', async (req, res) => {
    const { email, password } = req.body;

    if (email && password){
        const user = await UserModel.findOne({ email })
        if(user) res.status(400).json({ message: "Email already registered" })
        else{
            const SALT_ROUNDS = 10
            bcrypt.hash(password, SALT_ROUNDS)
                .then(hash => {
                    const newUser = new UserModel({
                        email: email,
                        password: hash,
                        posts: [],
                    })
                    newUser.save()
                        .then(user => {
                            res.json({ user })
                        })
                        .catch(err => {
                            res.status(505).json({ message: err })
                        })
                })
                .catch(err => {
                    res.status(505).json({ message: err })
                })
        }
    }else res.status(400).json({ message: "Username and password required" })
})

export default router