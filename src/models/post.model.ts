import { Schema, model } from 'mongoose'

const AuthorSchema = new Schema(
    {
        _id: { type: String, required: true },
        displayName: { type: String, required: true },
        profilePic: { type: Boolean, required: true },
    },
    { _id: false }
)

const CommentSchema = new Schema({
    author: { type: AuthorSchema, required: true },
    content: { type: String, required: true },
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
