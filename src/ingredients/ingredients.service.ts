import { BadRequestException, Injectable } from '@nestjs/common'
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
    const ingredient = await this.ingredientModel
      .find({ value: createIngredientDto.value.toLowerCase() })
      .exec()
    if (ingredient.length > 0)
      throw new BadRequestException('Ingredient already exists')

    const createdPost = new this.ingredientModel({
      value: createIngredientDto.value.toLowerCase(),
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
