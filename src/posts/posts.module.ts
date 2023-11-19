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
import { Comment, CommentSchema } from '../schemas/comment.schema'

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Post.name, schema: PostSchema },
      { name: User.name, schema: UserSchema },
      { name: Comment.name, schema: CommentSchema },
    ]),
    MongooseModule.forFeature([]),
    AuthModule,
    JwtModule.register({
      secret: process.env.ACCESS_SECRET,
    }),
  ],
  providers: [PostsService],
  controllers: [PostsController],
})
export class PostsModule {}
