import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose'
import mongoose, { HydratedDocument, Types } from 'mongoose'

export type CommentDocument = HydratedDocument<Comment>

@Schema()
export class Comment {
  @Prop({ required: true })
  createdAt: number

  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'User' })
  author: Types.ObjectId

  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'Post' })
  post: Types.ObjectId

  @Prop()
  content: string
}

export const CommentSchema = SchemaFactory.createForClass(Comment)
