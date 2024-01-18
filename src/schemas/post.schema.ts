import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose'
import mongoose, { HydratedDocument, Types } from 'mongoose'

export type PostDocument = HydratedDocument<Post>

@Schema()
export class Post {
  @Prop({ required: true })
  createdAt: number

  @Prop({ required: true })
  name: string

  @Prop()
  description: string

  @Prop({ required: true })
  ingredients: string[]

  @Prop({ required: true, type: mongoose.Schema.Types.ObjectId, ref: 'User' })
  author: Types.ObjectId

  @Prop({
    required: true,
    type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  })
  likes: Types.ObjectId[]

  @Prop({
    required: true,
    type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Comment' }],
  })
  comments: Types.ObjectId[]

  @Prop({
    required: true,
    type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Tag' }],
  })
  tags: Types.ObjectId[]

  @Prop()
  picture?: string

  @Prop({ required: true })
  verified: boolean
}

export const PostSchema = SchemaFactory.createForClass(Post)
