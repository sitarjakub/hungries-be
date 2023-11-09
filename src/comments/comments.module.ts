import { Module } from '@nestjs/common'
import { CommentsController } from './comments.controller'
import { CommentsService } from './comments.service'
import { MongooseModule } from '@nestjs/mongoose'
import { Post, PostSchema } from '../schemas/post.schema'
import { User, UserSchema } from '../schemas/user.schema'
import { AuthModule } from '../auth/auth.module'
import { JwtModule } from '@nestjs/jwt'
import 'dotenv/config'
import * as process from 'process'
import { Comment, CommentSchema } from '../schemas/comment.schema'

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Comment.name, schema: CommentSchema }]),
    MongooseModule.forFeature([{ name: Post.name, schema: PostSchema }]),
    MongooseModule.forFeature([{ name: User.name, schema: UserSchema }]),
    AuthModule,
    JwtModule.register({
      secret: process.env.ACCESS_SECRET,
    }),
  ],
  controllers: [CommentsController],
  providers: [CommentsService],
})
export class CommentsModule {}
