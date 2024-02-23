import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Query,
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
  async getPostComments(
    @Param('id') postId: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.commentsService.getPostComments(
      postId,
      page === undefined || Number.isNaN(Number(page))
        ? undefined
        : Number(page),
      limit === undefined || Number.isNaN(Number(limit))
        ? undefined
        : Number(limit),
    )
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
