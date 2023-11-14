import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common'
import { AuthGuard } from '../auth/auth.guard'
import { UserID } from '../auth/auth.decorator'
import { TagsService } from './tags.service'
import { CreateTagDto } from './dto/create-tag.dto'

@Controller()
export class TagsController {
  constructor(private tagsService: TagsService) {}
  @UseGuards(AuthGuard)
  @Post('tags')
  async create(@Body() createTagDto: CreateTagDto, @UserID() userId: string) {
    return this.tagsService.create(createTagDto, userId)
  }

  @Get('tags')
  async get(@Query('filter') filter?: string, @Query('limit') limit?: string) {
    return this.tagsService.get(filter, parseInt(limit))
  }

  @Get('posts/:id/tags')
  async getPostTags(@Param('id') postId: string) {
    return this.tagsService.getPostTags(postId)
  }
}
