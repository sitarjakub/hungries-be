import { Injectable, UnauthorizedException } from '@nestjs/common'
import { InjectModel } from '@nestjs/mongoose'
import { Model } from 'mongoose'
import { Post } from '../schemas/post.schema'
import { CreatePostDto } from './dto/create-post.dto'
import { User } from '../schemas/user.schema'

@Injectable()
export class PostsService {
  constructor(
    @InjectModel(Post.name) private postModel: Model<Post>,
    @InjectModel(User.name) private userModel: Model<User>,
  ) {}

  async create(createPostDto: CreatePostDto, userId: string) {
    const user = await this.userModel.findById(userId)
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
}
