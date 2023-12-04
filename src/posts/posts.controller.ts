import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Query,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common'
import { PostsService } from './posts.service'
import { CreatePostDto } from './dto/create-post.dto'
import { AuthGuard } from '../auth/auth.guard'
import { UserID } from '../auth/auth.decorator'
import { FileInterceptor } from '@nestjs/platform-express'
import { ImagePipe } from '../pipes/file.pipe'

@Controller('posts')
export class PostsController {
  constructor(private postsService: PostsService) {}

  @UseGuards(AuthGuard)
  @Post()
  async create(@Body() createPostDto: CreatePostDto, @UserID() userId: string) {
    return this.postsService.create(createPostDto, userId)
  }

  @UseGuards(AuthGuard)
  @Delete(':id')
  async delete(@Param('id') postId: string, @UserID() userId: string) {
    return this.postsService.delete(postId, userId)
  }

  @Get()
  async get(
    @Query('ingredients') ingredients?: string,
    @Query('author') authorId?: string,
  ) {
    return this.postsService.get(
      ingredients !== undefined ? ingredients.split(',') : undefined,
      authorId,
    )
  }

  @UseGuards(AuthGuard)
  @Post(':id/like')
  async like(@Param('id') postId: string, @UserID() userId: string) {
    return this.postsService.like(postId, userId)
  }

  @UseGuards(AuthGuard)
  @UseInterceptors(FileInterceptor('upload'))
  @Post(':id/picture')
  async uploadPicture(
    @Param('id') postId: string,
    @UserID() userId: string,
    @UploadedFile(ImagePipe) file: Buffer,
  ) {
    return this.postsService.uploadPostPic(postId, userId, file)
  }

  @Get(':id/picture')
  async getPicture(@Param('id') postId: string) {
    return this.postsService.getPostPic(postId)
  }
}
