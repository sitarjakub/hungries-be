import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose'
import mongoose, { HydratedDocument } from 'mongoose'
import { User } from './user.schema'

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
  author: User

  @Prop({ type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }] })
  likes: User[]
}

export const PostSchema = SchemaFactory.createForClass(Post)
