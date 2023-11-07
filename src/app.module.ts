import { Module } from '@nestjs/common'
import { AppController } from './app.controller'
import { AppService } from './app.service'
import { MongooseModule } from '@nestjs/mongoose'
import { UsersModule } from './users/users.module'
import 'dotenv/config'
import * as process from 'process'
import { ConfigModule } from '@nestjs/config'
import { AuthModule } from './auth/auth.module'
import { PostsModule } from './posts/posts.module'
import { IngredientsModule } from './ingredients/ingredients.module'

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    MongooseModule.forRoot(process.env.MONGO_URI),
    UsersModule,
    AuthModule,
    PostsModule,
    IngredientsModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
