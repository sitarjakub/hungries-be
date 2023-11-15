import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose'
import { HydratedDocument } from 'mongoose'

export type UserDocument = HydratedDocument<User>

@Schema()
export class User {
  @Prop({ required: true })
  createdAt: number

  @Prop({ required: true })
  email: string

  @Prop({ required: true })
  password: string

  @Prop({ required: true })
  displayName: string

  @Prop({ required: true })
  posts: string[]

  @Prop()
  profilePic: string

  @Prop({ required: true })
  verified: boolean
}

export const UserSchema = SchemaFactory.createForClass(User)
