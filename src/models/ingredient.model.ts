import { Schema, model } from 'mongoose'

const IngredientSchema = new Schema(
    {
        name: { type: String, required: true },
        authorId: { type: String, required: true },
    },
    { timestamps: true }
)

export default model('Ingredient', IngredientSchema)
