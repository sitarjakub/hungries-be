import {
  BadRequestException,
  Injectable,
  StreamableFile,
  UnauthorizedException,
} from '@nestjs/common'
import { InjectModel } from '@nestjs/mongoose'
import { Model, PipelineStage, Types } from 'mongoose'
import { Post } from '../schemas/post.schema'
import { CreatePostDto } from './dto/create-post.dto'
import { User } from '../schemas/user.schema'
import { Comment } from '../schemas/comment.schema'
import { createReadStream } from 'fs'
import { join } from 'path'
import { Sharp } from 'sharp'
import * as fs from 'fs'

@Injectable()
export class PostsService {
  constructor(
    @InjectModel(Post.name) private postModel: Model<Post>,
    @InjectModel(User.name) private userModel: Model<User>,
    @InjectModel(Comment.name) private commentModel: Model<Comment>,
  ) {}

  async get(ingredients?: string[], authorId?: string) {
    if (authorId !== undefined && !Types.ObjectId.isValid(authorId)) {
      throw new BadRequestException('Author not valid id')
    }

    const pipeline: PipelineStage[] = [
      {
        $limit: 5,
      },
    ]

    if (authorId) {
      pipeline.unshift({
        $match: { author: new Types.ObjectId(authorId) },
      })
    }

    if (ingredients && ingredients.length > 0) {
      const ingredientMatchStage: PipelineStage = {
        $addFields: {
          matchedCount: {
            $size: {
              $setIntersection: ['$ingredients', ingredients],
            },
          },
        },
      }

      const sortStage: PipelineStage = {
        $sort: { matchedCount: -1 },
      }

      pipeline.push(ingredientMatchStage, sortStage)
    }

    const posts = await this.postModel.aggregate(pipeline).exec()
    return { posts }
  }

  async create(createPostDto: CreatePostDto, userId: string) {
    const author = await this.userModel.findById(userId)
    const createdPost = new this.postModel({
      ...createPostDto,
      author: new Types.ObjectId(userId),
      likes: [],
      comments: [],
      createdAt: Date.now(),
      verified: author.verified ?? false,
    })

    await this.userModel.findByIdAndUpdate(userId, {
      $push: { posts: createdPost._id },
    })

    return await createdPost.save()
  }

  async delete(postId: string, userId: string) {
    const post = await this.postModel.findById(postId)

    if (!post) throw new BadRequestException(`Post ${postId} not found`)
    if (post.author.toString() !== userId)
      throw new UnauthorizedException('You are not the author')

    if (post.picture) {
      const filePath = `${__dirname}/../../public/storage/posts/${post.picture}`
      fs.access(filePath, fs.constants.F_OK, (err) => {
        if (!err) {
          fs.unlink(filePath, (unlinkErr) => {
            if (unlinkErr) {
              console.error('Error while deleting file', unlinkErr)
            }
          })
        }
      })
    }

    if (post.comments && post.comments.length > 0) {
      await this.commentModel.deleteMany({ _id: { $in: post.comments } })
    }

    await this.userModel.findByIdAndUpdate(userId, {
      $pull: { posts: postId },
    })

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

  async uploadPostPic(postId: string, userId: string, file: Sharp) {
    const post = await this.postModel.findById(postId)
    if (post.author.toString() !== userId)
      throw new UnauthorizedException("You're not the author")

    const path = `${__dirname}/../../public/storage/posts`
    const fileName = `${postId}.webp`

    try {
      await file.toFile(`${path}/${fileName}`)
    } catch (e) {
      throw new BadRequestException('Error while saving the file')
    }

    return this.postModel.findByIdAndUpdate(
      postId,
      {
        picture: fileName,
      },
      { new: true },
    )
  }

  async getPostPic(postId: string) {
    const post = await this.postModel.findById(postId)
    if (!post) throw new BadRequestException('Post not found')
    if (!post.picture)
      throw new BadRequestException("Post doesn't have a picture")

    const file = createReadStream(
      join(process.cwd(), `public/storage/posts/${post.picture}`),
    )
    return new StreamableFile(file)
  }
}
