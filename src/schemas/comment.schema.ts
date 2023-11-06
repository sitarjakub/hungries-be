import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose'
import mongoose, { HydratedDocument } from 'mongoose'
import { User } from './user.schema'

export type CommentDocument = HydratedDocument<Comment>

@Schema()
export class Comment {
  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'User' })
  author: User

  @Prop()
  content: string
}

export const CommentSchema = SchemaFactory.createForClass(Comment)
