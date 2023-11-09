import { BadRequestException, Injectable } from '@nestjs/common'
import { InjectModel } from '@nestjs/mongoose'
import { Post } from '../schemas/post.schema'
import { Model } from 'mongoose'
import { User } from '../schemas/user.schema'
import { Comment } from '../schemas/comment.schema'
import { CreateCommentDto } from './dto/create-comment.dto'

@Injectable()
export class CommentsService {
  constructor(
    @InjectModel(Comment.name) private commentModel: Model<Comment>,
    @InjectModel(Post.name) private postModel: Model<Post>,
    @InjectModel(User.name) private userModel: Model<User>,
  ) {}

  async create(
    createCommentDto: CreateCommentDto,
    postId: string,
    userId: string,
  ) {
    const comment = new this.commentModel({
      ...createCommentDto,
      author: userId,
    })

    await this.postModel
      .findByIdAndUpdate(postId, {
        $push: { comments: comment },
      })
      .catch(() => {
        throw new BadRequestException('Post not found')
      })

    return comment
  }
}
