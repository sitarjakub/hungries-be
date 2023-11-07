import { Body, Controller, Get, Post, Query, UseGuards } from '@nestjs/common'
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

  @Get()
  async get(@Query('ingredients') ingredients, @Query('author') authorId) {
    return this.postsService.get(
      ingredients !== undefined ? ingredients.split(',') : undefined,
      authorId,
    )
  }
}
