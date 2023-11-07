import { Body, Controller, Post, UseGuards } from '@nestjs/common'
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
}
