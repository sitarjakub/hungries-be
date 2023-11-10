import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common'
import { InjectModel } from '@nestjs/mongoose'
import { Model, Types } from 'mongoose'
import { Post } from '../schemas/post.schema'
import { CreatePostDto } from './dto/create-post.dto'
import { User } from '../schemas/user.schema'

@Injectable()
export class PostsService {
  constructor(
    @InjectModel(Post.name) private postModel: Model<Post>,
    @InjectModel(User.name) private userModel: Model<User>,
  ) {}

  async get(ingredients?: string[], authorId?: string) {
    if (authorId !== undefined && !Types.ObjectId.isValid(authorId)) {
      throw new BadRequestException('Author not valid id')
    }

    const posts = await this.postModel
      .find({
        ...(ingredients?.length > 0 && {
          ingredients: { $all: ingredients.map((item) => item.toLowerCase()) },
        }),
        ...(authorId !== undefined && {
          author: new Types.ObjectId(authorId),
        }),
      })
      .exec()

    return { posts }
  }

  async create(createPostDto: CreatePostDto, userId: string) {
    const user = await this.userModel.findById(userId).exec()
    if (!user)
      throw new UnauthorizedException('You have to be logged in to create post')

    const createdPost = new this.postModel({
      ...createPostDto,
      author: user,
      likes: [],
      comments: [],
    })

    return await createdPost.save()
  }

  async delete(postId: string, userId: string) {
    const post = await this.postModel.findById(postId)

    if (!post) throw new BadRequestException(`Post ${postId} not found`)
    if (post.author.toString() !== userId)
      throw new UnauthorizedException('You are not the author')

    return post.deleteOne()
  }

  async like(postId: string, userId: string) {
    const post = await this.postModel.findById(postId)
    const objectUserId = new Types.ObjectId(userId)

    return this.postModel.findByIdAndUpdate(
      postId,
      {
        ...(post.likes.includes(objectUserId)
          ? {
              $pull: { likes: userId },
            }
          : {
              $push: { likes: userId },
            }),
      },
      { new: true },
    )
  }
}
