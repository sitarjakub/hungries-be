import express from 'express'
import IngredientModel from '../models/ingredient.model'
import { AuthMiddleware } from '../middleware/auth.middleware'

const router = express.Router()

router.get('/', async (req, res) => {
    const { filter } = req.query

    const ingredients = await IngredientModel.find({
        ...(filter !== undefined &&
            filter !== '' && {
                name: { $regex: filter, $options: 'i' },
            }),
    })
        .limit(10)
        .exec()

    if (ingredients) {
        res.status(200).json({
            ingredients: ingredients.map((item) => item.name),
        })
    } else {
        res.status(404).json({
            message: 'No results',
        })
    }
})

router.post('/', AuthMiddleware, async (req, res) => {
    const { name } = req.body
    const userId = res.locals.userId

    if (userId) {
        if (name && name !== '') {
            const newIngredient = new IngredientModel({
                name: name,
                authorId: userId,
            })
            newIngredient
                .save()
                .then((ingredient) => {
                    res.json({
                        ingredient: ingredient,
                    })
                })
                .catch((err) => {
                    res.status(500).json({
                        message:
                            err.message ??
                            'Error occured while saving ingredient',
                    })
                })
        } else {
            res.status(400).json({
                message: 'Ingredient name required',
            })
        }
    } else {
        res.status(401).json({
            message: 'Unauhorized',
        })
    }
})

export default router
