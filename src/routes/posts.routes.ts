import express from "express"
import PostModel from "../models/post.model"
import { getUserFromToken } from "../controllers/auth-controller"

const router = express.Router()

router.get('/', async (req, res) => {
    const posts = await PostModel.find({}).exec()

    if (posts){
        res.status(200).json({
            posts: posts
        })
    }else{
        res.status(404).json({
            message: "No results"
        })
    }
})

router.post('/', async (req, res) => {
    const { accessToken } = req.cookies

    if(!accessToken) res.status(401).json({ message: "Token required" })
    else{
        const data = req.body;
        if(data.name && data.ingredients){
            const user = await getUserFromToken(accessToken)

            if(user){
                const newPost = new PostModel({
                    name: data.name,
                    ingredients: data.ingredients,
                    description: data.description ?? undefined,
                    author: user._id
                })
                newPost.save()
                    .then(post => {
                        user.posts = [...user.posts, post._id.toString()]
                        user.save()
                            .then(() => {
                                res.json({ post: post })
                            })
                            .catch(err => {
                                res.status(500).json({ message: err })
                            })
                    })
                    .catch(err => {
                        res.status(500).json({ message: err })
                    })
            }else res.status(500).json({ message: "User not found" })
        } else {
            res.status(401).json({
                message: "Name and ingredients required"
            })
        }
    }
})

export default router