import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose'
import mongoose, { HydratedDocument, Types } from 'mongoose'
import { Comment, CommentSchema } from './comment.schema'

export type PostDocument = HydratedDocument<Post>

@Schema()
export class Post {
  @Prop()
  name: string

  @Prop()
  description: string

  @Prop()
  ingredients: string[]

  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'User' })
  author: Types.ObjectId

  @Prop({ type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }] })
  likes: Types.ObjectId[]

  @Prop({ type: [CommentSchema] })
  comments: Comment
}

export const PostSchema = SchemaFactory.createForClass(Post)
