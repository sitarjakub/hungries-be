import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose'
import mongoose, { HydratedDocument } from 'mongoose'
import { User } from './user.schema'

export type IngredientDocument = HydratedDocument<Ingredient>

@Schema()
export class Ingredient {
  @Prop()
  value: string

  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'User' })
  author: User
}

export const IngredientSchema = SchemaFactory.createForClass(Ingredient)
