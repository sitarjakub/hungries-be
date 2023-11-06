import { Body, Controller, Post, UseGuards } from '@nestjs/common'
import { PostsService } from './posts.service'
import { CreatePostDto } from './dto/create-post.dto'
import { AuthGuard } from '../auth/auth.guard'
import { UserID } from '../auth/auth.decorator'

@Controller('posts')
export class PostsController {
  constructor(private postsService: PostsService) {}

  @UseGuards(AuthGuard)
  @Post()
  async create(@Body() createPostDto: CreatePostDto, @UserID() userId: string) {
    return this.postsService.create(createPostDto, userId)
  }
}
