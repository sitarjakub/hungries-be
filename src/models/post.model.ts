import mongoose from 'mongoose'

const Schema = mongoose.Schema
const PostSchema = new Schema({
    name: { type: String, required: true },
    ingredients: { type: [String], required: true },
    description: { type: String },
    author: { type: String, required: true },
}, { timestamps: true });

export default mongoose.model("Post", PostSchema)