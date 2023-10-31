import express from 'express'
import PostModel from '../models/post.model'
import PostSchema from '../models/post.model'
import { AuthMiddleware } from '../middleware/auth.middleware'
import UserModel from '../models/user.model'
import fs from 'fs'
import multer from 'multer'
import path from 'path'

const fileStorage = multer.diskStorage({
    destination: (_, __, cb) => {
        cb(null, path.join(__dirname, '../../public/storage/posts'))
    },
    filename: (req, file, cb) => {
        cb(
            null,
            `${req.params.id ?? Date.now().toString()}.${file.originalname
                .split('.')
                .at(-1)}`
        )
    },
})
const upload = multer({ storage: fileStorage })
const router = express.Router()

router.use(AuthMiddleware)

router.get('/', async (req, res) => {
    const { ingredients, author } = req.query

    const posts = await PostModel.find({
        ...(ingredients !== undefined &&
            ingredients !== '' && {
                ingredients: {
                    $all: ingredients.toString().split(','),
                },
            }),
        ...(author !== undefined &&
            author !== '' && {
                'author.id': { $gte: author },
            }),
    }).exec()

    if (posts) {
        res.status(200).json({
            posts: posts,
        })
    } else {
        res.status(404).json({
            message: 'No results',
        })
    }
})

router.post('/', async (req, res) => {
    const data = req.body
    const userId = res.locals.userId

    if (userId && data.name && data.ingredients) {
        const user = await UserModel.findById(userId)
        if (user) {
            const newPost = new PostModel({
                name: data.name,
                ingredients: data.ingredients,
                description: data.description,
                author: {
                    id: user._id.toString(),
                    displayName: user.displayName,
                    profilePic: user.profilePic !== undefined,
                },
                likes: [],
                comments: [],
            })
            newPost
                .save()
                .then((post) => {
                    user.posts = [...user.posts, post._id.toString()]
                    user.save()
                        .then(() => {
                            if (data.photo) {
                                fs.rename(
                                    data.photo.path,
                                    '../../public/storage/test.jpg',
                                    function (err) {
                                        if (err) console.log('ERROR: ' + err)
                                    }
                                )
                            }
                            res.json({ post: post })
                        })
                        .catch((err) => {
                            res.status(500).json({ message: err })
                        })
                })
                .catch((err) => {
                    res.status(500).json({ message: err })
                })
        } else res.status(500).json({ message: 'User not found' })
    } else {
        res.status(401).json({
            message: 'Name and ingredients required',
        })
    }
})

router.get('/:id/photo', (req, res) => {
    PostModel.findById(req.params.id)
        .then((post) => {
            if (post && post.imagePath) {
                res.sendFile(post.imagePath)
            } else {
                res.status(404).json({ message: 'Image not found' })
            }
        })
        .catch((err) => {
            res.status(404).json({ message: err.message ?? 'Post not found' })
        })
})

router.post('/:id/photo', upload.single('upload'), (req, res) => {
    if (req.file) {
        PostModel.findByIdAndUpdate(req.params.id, {
            imagePath: req.file.path,
        })
            .then((newPost) => {
                res.json({ post: newPost })
            })
            .catch((err) => {
                res.status(500).json({
                    message: err.message ?? 'Error occurred when saving post',
                })
            })
    } else res.status(400).json({ message: 'No file sent' })
})

router.post('/:id/comments', (req, res) => {
    const userId = res.locals.userId
    const { content } = req.body
    if (userId && content) {
        UserModel.findById(userId)
            .then((user) => {
                if (user === null)
                    return res.status(500).json({ message: 'User not found' })
                PostModel.findByIdAndUpdate(
                    req.params.id,
                    {
                        $push: {
                            comments: {
                                author: {
                                    _id: user._id,
                                    displayName: user.displayName ?? 'Unknown',
                                    profilePic: user.profilePic !== undefined,
                                },
                                content: content,
                            },
                        },
                    },
                    { new: true }
                )
                    .then((post) => {
                        if (post === null)
                            return res.status(500).json({
                                message: 'Error occurred when saving comment',
                            })
                        res.json(post.comments.at(-1))
                    })
                    .catch(() => {
                        res.status(500).json({
                            message: 'Error occurred when saving comment',
                        })
                    })
            })
            .catch(() => {
                res.status(500).json({ message: 'User not found' })
            })
    } else res.status(401).json({ message: 'User not found' })
})

router.post('/:id/like', (req, res) => {
    const userId = res.locals.userId
    PostSchema.findById(req.params.id)
        .then((post) => {
            if (post === null)
                return res.status(500).json({ message: 'Post not found' })

            post.likes.includes(userId)
                ? (post.likes = post.likes.filter((i) => i !== userId))
                : post.likes.push(userId)

            post.save()
                .then((newPost) => {
                    res.json(newPost)
                })
                .catch((err) => {
                    res.status(500).json({
                        message: err.message ?? "Post couldn't save",
                    })
                })
        })
        .catch((err) => {
            res.status(500).json({ message: err.message ?? 'Post not found' })
        })
})

router.delete('/:id', (req, res) => {
    const userId = res.locals.userId
    PostSchema.findById(req.params.id)
        .then((post) => {
            if (post === null)
                return res.status(404).json({ message: 'Post not found' })
            if (post.author._id !== userId)
                return res.status(401).json({ message: "You're not an author" })

            post.deleteOne()
                .then(() => {
                    res.json({ message: 'Post deleted' })
                })
                .catch((err) => {
                    res.status(500).json({
                        message:
                            err.message ?? 'Error occurred when deleting post',
                    })
                })
        })
        .catch((err) => {
            res.status(500).json({ message: err.message ?? 'Post not found' })
        })
})

export default router
