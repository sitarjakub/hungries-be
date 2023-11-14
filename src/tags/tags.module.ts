import { Module } from '@nestjs/common'
import { TagsController } from './tags.controller'
import { TagsService } from './tags.service'
import { MongooseModule } from '@nestjs/mongoose'
import { User, UserSchema } from '../schemas/user.schema'
import { AuthModule } from '../auth/auth.module'
import { JwtModule } from '@nestjs/jwt'
import 'dotenv/config'
import * as process from 'process'
import { Tag, TagSchema } from '../schemas/tag.schema'
import { Post, PostSchema } from '../schemas/post.schema'

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Tag.name, schema: TagSchema }]),
    MongooseModule.forFeature([{ name: User.name, schema: UserSchema }]),
    MongooseModule.forFeature([{ name: Post.name, schema: PostSchema }]),
    AuthModule,
    JwtModule.register({
      secret: process.env.ACCESS_SECRET,
    }),
  ],
  providers: [TagsService],
  controllers: [TagsController],
})
export class TagsModule {}
