import { Module } from '@nestjs/common'
import { IngredientsService } from './ingredients.service'
import { IngredientsController } from './ingredients.controller'
import { MongooseModule } from '@nestjs/mongoose'
import { AuthModule } from '../auth/auth.module'
import { Ingredient, IngredientSchema } from '../schemas/ingredient.schema'
import { User, UserSchema } from '../schemas/user.schema'
import 'dotenv/config'
import * as process from 'process'
import { JwtModule } from '@nestjs/jwt'

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Ingredient.name, schema: IngredientSchema },
    ]),
    MongooseModule.forFeature([{ name: User.name, schema: UserSchema }]),
    AuthModule,
    JwtModule.register({
      secret: process.env.ACCESS_SECRET,
    }),
  ],
  providers: [IngredientsService],
  controllers: [IngredientsController],
})
export class IngredientsModule {}
