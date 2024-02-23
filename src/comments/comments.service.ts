import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common'
import { InjectModel } from '@nestjs/mongoose'
import { Post } from '../schemas/post.schema'
import { Model, PipelineStage, Types } from 'mongoose'
import { Comment } from '../schemas/comment.schema'
import { CreateCommentDto } from './dto/create-comment.dto'

@Injectable()
export class CommentsService {
  constructor(
    @InjectModel(Comment.name) private commentModel: Model<Comment>,
    @InjectModel(Post.name) private postModel: Model<Post>,
  ) {}

  async getPostComments(postId: string, page: number = 1, limit: number = 20) {
    const post = await this.postModel.findById(postId)

    const skip = (page - 1) * limit
    const pipeline: PipelineStage[] = [
      {
        $match: { _id: { $in: post.comments } },
      },
      {
        $facet: {
          paginatedResults: [{ $skip: skip }, { $limit: limit }],
          totalCount: [{ $count: 'count' }],
        },
      },
    ]

    const result = await this.commentModel.aggregate(pipeline).exec()
    const totalPostsCount = result[0]?.totalCount[0]?.count || 0
    const totalPage = Math.ceil(totalPostsCount / limit)

    return {
      comments: result[0]?.paginatedResults || [],
      page,
      totalPage,
    }
  }
  async create(
    createCommentDto: CreateCommentDto,
    postId: string,
    userId: string,
  ) {
    const post = await this.postModel.findById(postId)
    if (!post) throw new BadRequestException('Post not found')

    const createdComment = new this.commentModel({
      ...createCommentDto,
      author: userId,
      post: postId,
      createdAt: Date.now(),
    })
    const comment = await createdComment.save()

    await this.postModel.findByIdAndUpdate(postId, {
      $push: { comments: comment._id },
    })
    return comment
  }

  async like(commentId: string, userId: string) {
    const comment = await this.commentModel.findById(commentId)
    if (!comment) throw new BadRequestException('Comment not found')
    return this.commentModel.findByIdAndUpdate(
      commentId,
      {
        ...(comment.likes && comment.likes.includes(new Types.ObjectId(userId))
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

  async delete(commentId: string, userId: string) {
    const comment = await this.commentModel.findById(commentId)
    if (!comment) throw new BadRequestException('Comment not found')
    if (comment.author.toString() !== userId)
      throw new UnauthorizedException('You are not the author')

    await this.postModel.findByIdAndUpdate(comment.post, {
      $pull: { comments: comment._id },
    })
    return this.commentModel.findByIdAndDelete(commentId)
  }
}
