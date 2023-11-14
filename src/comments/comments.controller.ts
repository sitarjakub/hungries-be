import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common'
import { CommentsService } from './comments.service'
import { AuthGuard } from '../auth/auth.guard'
import { UserID } from '../auth/auth.decorator'
import { CreateCommentDto } from './dto/create-comment.dto'

@Controller()
export class CommentsController {
  constructor(private commentsService: CommentsService) {}
  @UseGuards(AuthGuard)
  @Post('posts/:id/comments')
  async create(
    @Body() createCommentDto: CreateCommentDto,
    @Param('id') postId: string,
    @UserID() userId: string,
  ) {
    return this.commentsService.create(createCommentDto, postId, userId)
  }

  @Get('posts/:id/comments')
  async getPostComments(@Param('id') postId: string) {
    return this.commentsService.getPostComments(postId)
  }

  @UseGuards(AuthGuard)
  @Post('comments/:id/like')
  async likeComment(@Param('id') commentId: string, @UserID() userId: string) {
    return this.commentsService.like(commentId, userId)
  }

  @UseGuards(AuthGuard)
  @Delete('comments/:id')
  async delete(@Param('id') commentId: string, @UserID() userId: string) {
    return this.commentsService.delete(commentId, userId)
  }
}
