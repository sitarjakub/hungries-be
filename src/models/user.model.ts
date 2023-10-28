import mongoose from 'mongoose'

const Schema = mongoose.Schema
const UserSchema = new Schema(
    {
        displayName: { type: String, required: true },
        email: { type: String, required: true, unique: true },
        password: { type: String, required: true },
        posts: { type: [String], required: true },
        profilePic: { type: String, required: false },
    },
    { timestamps: true }
)

export default mongoose.model('User', UserSchema)
