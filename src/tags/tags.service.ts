import { BadRequestException, Injectable } from '@nestjs/common'
import { InjectModel } from '@nestjs/mongoose'
import { Model, Types } from 'mongoose'
import { Tag } from '../schemas/tag.schema'
import { CreateTagDto } from './dto/create-tag.dto'
import * as uniqolor from 'uniqolor'
import { Post } from '../schemas/post.schema'

@Injectable()
export class TagsService {
  constructor(
    @InjectModel(Tag.name) private tagModel: Model<Tag>,
    @InjectModel(Post.name) private postModel: Model<Post>,
  ) {}

  async create(createTagDto: CreateTagDto, userId: string) {
    const ingredients = await this.tagModel
      .find({ name: createTagDto.name })
      .exec()
    if (ingredients.length > 0)
      throw new BadRequestException('Tag already exists')

    const createdTag = new this.tagModel({
      ...createTagDto,
      color: uniqolor(createTagDto.name, { lightness: 70 }).color,
      author: new Types.ObjectId(userId),
    })

    return createdTag.save()
  }

  async get(filter?: string, limit?: number) {
    return this.tagModel
      .find({
        ...(filter &&
          filter !== '' && {
            name: { $regex: filter, $options: 'i' },
          }),
      })
      .limit(limit ?? 5)
      .exec()
  }

  async getPostTags(postId: string) {
    const post = await this.postModel.findById(postId)
    if (!post) throw new BadRequestException('Post not found')

    const tags: Tag[] = []
    for (const tagId of post.tags) {
      const tag = await this.tagModel.findById(tagId)
      tag !== undefined && tags.push(tag)
    }

    return tags
  }
}
