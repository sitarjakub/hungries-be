import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose'
import mongoose, { HydratedDocument, Types } from 'mongoose'

export type TagDocument = HydratedDocument<Tag>

@Schema()
export class Tag {
  @Prop()
  name: string

  @Prop()
  color: string

  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'User' })
  author: Types.ObjectId
}

export const TagSchema = SchemaFactory.createForClass(Tag)
