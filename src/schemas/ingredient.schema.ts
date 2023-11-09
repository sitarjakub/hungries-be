import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose'
import mongoose, { HydratedDocument, Types } from 'mongoose'

export type IngredientDocument = HydratedDocument<Ingredient>

@Schema()
export class Ingredient {
  @Prop()
  value: string

  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'User' })
  author: Types.ObjectId
}

export const IngredientSchema = SchemaFactory.createForClass(Ingredient)
