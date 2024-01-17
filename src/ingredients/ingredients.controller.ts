import { Body, Controller, Get, Post, Query, UseGuards } from '@nestjs/common'
import { AuthGuard } from '../auth/auth.guard'
import { UserID } from '../auth/auth.decorator'
import { IngredientsService } from './ingredients.service'
import { CreateIngredientDto } from './dto/create-ingredient.dto'

@Controller('ingredients')
export class IngredientsController {
  constructor(private ingredientsService: IngredientsService) {}
  @UseGuards(AuthGuard)
  @Post()
  async create(
    @Body() createIngredientDto: CreateIngredientDto,
    @UserID() userId: string,
  ) {
    return this.ingredientsService.create(createIngredientDto, userId)
  }

  @Get()
  async find(
    @Query('filter') filter?: string,
    @Query('limit') limit?: string,
    @Query('dontInclude') dontInclude?: string,
  ) {
    return this.ingredientsService.find(filter, parseInt(limit), dontInclude)
  }
}
