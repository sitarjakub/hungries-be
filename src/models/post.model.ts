import { Schema, model } from 'mongoose'

const AuthorSchema = new Schema({
    id: { type: String, required: true },
    displayName: { type: String, required: true },
})

const CommentSchema = new Schema({
    id: {
        type: Schema.Types.ObjectId,
        index: true,
        required: true,
        auto: true,
    },
    author: { type: AuthorSchema, required: true },
})

const PostSchema = new Schema(
    {
        name: { type: String, required: true },
        author: { type: AuthorSchema, required: true },
        imagePath: { type: String, required: false },
        ingredients: { type: [String], required: true },
        description: { type: String, required: false },
        likes: { type: [String], required: true },
        comments: { type: [CommentSchema], required: true },
    },
    { timestamps: true }
)

export default model('Post', PostSchema)
