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
import { CommentsModule } from './comments/comments.module'
import { TagsModule } from './tags/tags.module'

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
    CommentsModule,
    TagsModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
