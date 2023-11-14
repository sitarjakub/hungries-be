import { Body, Controller, Post, UseGuards } from '@nestjs/common'
import { AuthGuard } from '../auth/auth.guard'
import { UserID } from '../auth/auth.decorator'
import { TagsService } from './tags.service'
import { CreateTagDto } from './dto/create-tag.dto'

@Controller('tags')
export class TagsController {
  constructor(private tagsService: TagsService) {}
  @UseGuards(AuthGuard)
  @Post()
  async create(@Body() createTagDto: CreateTagDto, @UserID() userId: string) {
    return this.tagsService.create(createTagDto, userId)
  }
}
