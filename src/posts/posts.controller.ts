import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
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
import { UpdatePostDto } from './dto/update=post.dto'

@Controller('posts')
export class PostsController {
  constructor(private postsService: PostsService) {}

  @UseGuards(AuthGuard)
  @Post()
  async create(@Body() createPostDto: CreatePostDto, @UserID() userId: string) {
    return this.postsService.create(createPostDto, userId)
  }

  @Get(':id')
  async getPost(@Param('id') postId: string) {
    return this.postsService.getSinglePost(postId)
  }

  @UseGuards(AuthGuard)
  @Put(':id')
  async update(
    @Param('id') postId: string,
    @Body() createPostDto: UpdatePostDto,
    @UserID() userId: string,
  ) {
    return this.postsService.update(postId, userId, createPostDto)
  }

  @UseGuards(AuthGuard)
  @Delete(':id')
  async delete(@Param('id') postId: string, @UserID() userId: string) {
    return this.postsService.delete(postId, userId)
  }

  @Get()
  async get(
    @Query('page') page?: string,
    @Query('ingredients') ingredients?: string,
    @Query('author') authorId?: string,
    @Query('verifiedOnly') verified?: string,
    @Query('limit') limit?: string,
  ) {
    return this.postsService.get(
      Number.isNaN(Number(page)) ? undefined : Number(page),
      ingredients !== undefined ? ingredients.split(',') : undefined,
      authorId,
      verified === 'true',
      Number.isNaN(Number(limit)) ? undefined : Number(limit),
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
