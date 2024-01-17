import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common'
import { InjectModel } from '@nestjs/mongoose'
import { FilterQuery, Model, Types } from 'mongoose'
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
    if (user === null)
      throw new UnauthorizedException('Your account was not found')
    if (!user.verified)
      throw new UnauthorizedException('Your account is not verified')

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

  async find(filter?: string, limit?: number, dontInclude?: string) {
    const query: FilterQuery<Ingredient> = {}

    if (filter || dontInclude) {
      query.value = {}

      if (filter) {
        query.value.$regex = filter
        query.value.$options = 'i'
      }

      if (dontInclude) {
        query.value.$nin = dontInclude.split(',')
      }
    }

    return this.ingredientModel.find(query).limit(limit).exec()
  }
}
