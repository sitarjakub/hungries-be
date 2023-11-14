import { Injectable } from '@nestjs/common'
import { InjectModel } from '@nestjs/mongoose'
import { Model, Types } from 'mongoose'
import { Ingredient } from '../schemas/ingredient.schema'
import { CreateIngredientDto } from './dto/create-ingredient.dto'

@Injectable()
export class IngredientsService {
  constructor(
    @InjectModel(Ingredient.name) private ingredientModel: Model<Ingredient>,
  ) {}

  async create(createIngredientDto: CreateIngredientDto, userId: string) {
    const createdPost = new this.ingredientModel({
      ...createIngredientDto,
      author: new Types.ObjectId(userId),
    })

    return await createdPost.save()
  }

  async find(filter?: string, limit?: number) {
    return this.ingredientModel
      .find({
        ...(filter &&
          filter !== '' && {
            value: { $regex: filter, $options: 'i' },
          }),
      })
      .limit(limit ?? 5)
      .exec()
  }
}
