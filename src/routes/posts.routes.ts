import express from "express"
import PostModel from "../models/post.model"
import { AuthMiddleware } from "../middleware/auth.middleware"
import UserModel from "../models/user.model"

const router = express.Router()

router.get('/', async (req, res) => {
    const { ingredients, author } = req.query
    
    const posts = await PostModel.find({
        ...ingredients !== undefined && ingredients !== '' && {
            ingredients: {
                $all: ingredients.toString().split(',')
            }
        },
        ...author !== undefined && author !== '' && {
            'author.id': { $gte: author }
        }
    }).exec()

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

router.post('/', AuthMiddleware, async (req, res) => {
    const data = req.body;
    const userId = res.locals.userId
    
    if(userId && data.name && data.ingredients){
        const user = await UserModel.findById(userId)
        if(user){
            const newPost = new PostModel({
                name: data.name,
                ingredients: data.ingredients,
                description: data.description,
                author: {
                    id: user._id.toString(),
                    displayName: user.displayName
                },
                likes: [],
                comments: [],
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
})

export default router