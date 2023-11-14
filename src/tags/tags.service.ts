import { BadRequestException, Injectable } from '@nestjs/common'
import { InjectModel } from '@nestjs/mongoose'
import { Model, Types } from 'mongoose'
import { Tag } from '../schemas/tag.schema'
import { CreateTagDto } from './dto/create-tag.dto'

@Injectable()
export class TagsService {
  constructor(@InjectModel(Tag.name) private tagModel: Model<Tag>) {}

  private generateRandomLightColorHex() {
    const componentToHex = (c: number) => {
      const hex = c.toString(16)
      return hex.length == 1 ? '0' + hex : hex
    }

    const red = Math.floor(Math.random() * 150) + 100
    const green = Math.floor(Math.random() * 150) + 100
    const blue = Math.floor(Math.random() * 150) + 100

    const redHex = componentToHex(red)
    const greenHex = componentToHex(green)
    const blueHex = componentToHex(blue)

    return `#${redHex}${greenHex}${blueHex}`
  }

  async create(createTagDto: CreateTagDto, userId: string) {
    const ingredients = await this.tagModel
      .find({ name: createTagDto.name })
      .exec()
    if (ingredients.length > 0)
      throw new BadRequestException('Tag already exists')

    const createdTag = new this.tagModel({
      ...createTagDto,
      color: this.generateRandomLightColorHex(),
      author: new Types.ObjectId(userId),
    })

    return createdTag.save()
  }
}
