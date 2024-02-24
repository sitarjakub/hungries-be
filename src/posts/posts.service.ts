import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  StreamableFile,
  UnauthorizedException,
} from '@nestjs/common'
import { InjectModel } from '@nestjs/mongoose'
import { Model, PipelineStage, Types } from 'mongoose'
import { Post } from '../schemas/post.schema'
import { CreatePostDto } from './dto/create-post.dto'
import { User } from '../schemas/user.schema'
import { Comment } from '../schemas/comment.schema'
import { Storage } from '@google-cloud/storage'
import 'dotenv/config'
import * as process from 'process'
import { UpdatePostDto } from './dto/update=post.dto'

@Injectable()
export class PostsService {
  private storage = new Storage({
    projectId: process.env.GOOGLE_PROJECT_ID,
    keyFilename: 'gcloud-key.json',
  })
  private bucket = this.storage.bucket(
    process.env.ENVIROMENT === 'production'
      ? 'hungries-bucket'
      : 'hungries-test',
  )

  constructor(
    @InjectModel(Post.name) private postModel: Model<Post>,
    @InjectModel(User.name) private userModel: Model<User>,
    @InjectModel(Comment.name) private commentModel: Model<Comment>,
  ) {}

  async get(
    page: number = 1,
    ingredients: string[] = [],
    authorId?: string,
    verifiedOnly?: boolean,
    limit: number = 20,
  ) {
    if (authorId && !Types.ObjectId.isValid(authorId)) {
      throw new BadRequestException('Author ID is not valid')
    }

    const pipeline: PipelineStage[] = []

    if (authorId || verifiedOnly !== undefined) {
      pipeline.unshift({
        $match: {
          ...(authorId && { author: new Types.ObjectId(authorId) }),
          ...(verifiedOnly === true && { verified: true }),
        },
      })
    }

    if (ingredients.length > 0) {
      const ingredientMatchStage: PipelineStage = {
        $addFields: {
          matchedCount: {
            $size: { $setIntersection: ['$ingredients', ingredients] },
          },
        },
      }

      pipeline.push(ingredientMatchStage, { $sort: { matchedCount: -1 } })
    }

    const skip = (page - 1) * limit

    pipeline.push({
      $facet: {
        paginatedResults: [{ $skip: skip }, { $limit: limit }],
        totalCount: [{ $count: 'count' }],
      },
    })

    const result = await this.postModel.aggregate(pipeline).exec()

    const totalPostsCount = result[0]?.totalCount[0]?.count || 0
    const totalPage = Math.ceil(totalPostsCount / limit)

    return {
      posts: result[0]?.paginatedResults || [],
      page,
      totalPage,
    }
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
      await this.bucket.file(post.picture).delete()
    }

    if (post.comments && post.comments.length > 0) {
      await this.commentModel.deleteMany({ _id: { $in: post.comments } })
    }

    await this.userModel.findByIdAndUpdate(userId, {
      $pull: { posts: postId },
    })

    return post.deleteOne()
  }

  async update(postId: string, userId: string, updatePostDto: UpdatePostDto) {
    const post = await this.postModel.findById(postId)

    if (!post) throw new BadRequestException(`Post ${postId} not found`)
    if (post.author.toString() !== userId)
      throw new UnauthorizedException('You are not the author')

    return this.postModel.findByIdAndUpdate(
      postId,
      {
        ...updatePostDto,
      },
      { new: true },
    )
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

  async uploadPostPic(postId: string, userId: string, file: Buffer) {
    const post = await this.postModel.findById(postId)
    if (post.author.toString() !== userId)
      throw new UnauthorizedException("You're not the author")

    const filePath = `posts/${postId}.webp`
    try {
      await this.bucket.file(filePath).save(file)
    } catch (e) {
      console.error(e)
      throw new InternalServerErrorException('Error while saving the file')
    }

    return this.postModel.findByIdAndUpdate(
      postId,
      {
        picture: filePath,
      },
      { new: true },
    )
  }

  async getPostPic(postId: string) {
    try {
      const post = await this.postModel.findById(postId)
      const fileRef = this.bucket.file(post.picture)
      const file = await fileRef.download()
      return new StreamableFile(file[0])
    } catch (e) {
      throw new InternalServerErrorException(
        e.message ?? 'Error while retrieving the file',
      )
    }
  }

  async getSinglePost(postId: string) {
    try {
      return this.postModel.findById(postId)
    } catch (e) {
      throw new BadRequestException(e.message ?? 'Post not found')
    }
  }
}
