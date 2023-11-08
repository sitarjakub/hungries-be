import { Module } from '@nestjs/common'
import { PostsService } from './posts.service'
import { PostsController } from './posts.controller'
import { MongooseModule } from '@nestjs/mongoose'
import { AuthModule } from '../auth/auth.module'
import { Post, PostSchema } from '../schemas/post.schema'
import { User, UserSchema } from '../schemas/user.schema'
import 'dotenv/config'
import * as process from 'process'
import { JwtModule } from '@nestjs/jwt'

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Post.name, schema: PostSchema }]),
    MongooseModule.forFeature([{ name: User.name, schema: UserSchema }]),
    AuthModule,
    JwtModule.register({
      secret: process.env.ACCESS_SECRET,
    }),
  ],
  providers: [PostsService],
  controllers: [PostsController],
})
export class PostsModule {}
