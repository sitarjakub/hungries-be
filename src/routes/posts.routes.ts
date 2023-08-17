import express from "express"
import PostModel from "../models/post.model"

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
    const data = req.body;
    if(data.name && data.ingredients){
        const newPost = new PostModel({
            name: data.name,
            ingredients: data.ingredients,
        })
        newPost.save()
            .then(post => {
                res.json({
                    post: post
                })
            })
            .catch(err => {
                res.status(500).json({
                    message: err
                })
            })
    } else {
        res.status(401).json({
            message: "Name and ingredients required"
        })
    }
})

export default router