import { BadRequestException, Injectable } from '@nestjs/common'
import { InjectModel } from '@nestjs/mongoose'
import { Post } from '../schemas/post.schema'
import { Model } from 'mongoose'
import { Comment } from '../schemas/comment.schema'
import { CreateCommentDto } from './dto/create-comment.dto'

@Injectable()
export class CommentsService {
  constructor(
    @InjectModel(Comment.name) private commentModel: Model<Comment>,
    @InjectModel(Post.name) private postModel: Model<Post>,
  ) {}

  async getPostComments(postId: string) {
    const post = await this.postModel.findById(postId)
    return this.commentModel.find({ _id: { $in: post.comments } })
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
}
