import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common'
import { CommentsService } from './comments.service'
import { AuthGuard } from '../auth/auth.guard'
import { UserID } from '../auth/auth.decorator'
import { CreateCommentDto } from './dto/create-comment.dto'

@Controller('posts')
export class CommentsController {
  constructor(private commentsService: CommentsService) {}
  @UseGuards(AuthGuard)
  @Post(':id/comments')
  async create(
    @Body() createCommentDto: CreateCommentDto,
    @Param('id') postId: string,
    @UserID() userId: string,
  ) {
    return this.commentsService.create(createCommentDto, postId, userId)
  }

  @Get(':id/comments')
  async getPostComments(@Param('id') postId: string) {
    return this.commentsService.getPostComments(postId)
  }
}
