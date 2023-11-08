import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose'
import mongoose, { HydratedDocument } from 'mongoose'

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
  author: string

  @Prop({ type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }] })
  likes: string[]
}

export const PostSchema = SchemaFactory.createForClass(Post)
