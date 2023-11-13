import { Injectable, UnauthorizedException } from '@nestjs/common'
import { InjectModel } from '@nestjs/mongoose'
import { Model } from 'mongoose'
import { Ingredient } from '../schemas/ingredient.schema'
import { CreateIngredientDto } from './dto/create-ingredient.dto'
import { User } from '../schemas/user.schema'

@Injectable()
export class IngredientsService {
  constructor(
    @InjectModel(Ingredient.name) private ingredientModel: Model<Ingredient>,
    @InjectModel(User.name) private userModel: Model<User>,
  ) {}

  async create(createIngredientDto: CreateIngredientDto, userId: string) {
    const user = await this.userModel.findById(userId)
    if (!user)
      throw new UnauthorizedException('You have to be logged in to create post')

    const createdPost = new this.ingredientModel({
      ...createIngredientDto,
      author: user,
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
