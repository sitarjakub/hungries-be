import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  StreamableFile,
  UnauthorizedException,
} from '@nestjs/common'
import { InjectModel } from '@nestjs/mongoose'
import { User } from '../schemas/user.schema'
import { Model, Types } from 'mongoose'
import { CreateUserDto } from './dto/create-user.dto'
import { AuthService } from '../auth/auth.service'
import { LoginDto } from './dto/login.dto'
import { RefreshTokensDto } from './dto/refresh-tokens.dto'
import { Storage } from '@google-cloud/storage'
import 'dotenv/config'
import * as process from 'process'
import { Post } from '../schemas/post.schema'

@Injectable()
export class UsersService {
  private storage = new Storage({
    projectId: process.env.GOOGLE_PROJECT_ID,
    keyFilename: 'gcloud-key.json',
  })
  private bucket = this.storage.bucket(
    process.env.ENVIROMENT === 'production'
      ? 'hungries-bucket'
      : 'hungries-test',
  )

  constructor(
    @InjectModel(User.name) private userModel: Model<User>,
    @InjectModel(Post.name) private postModel: Model<Post>,
    private authService: AuthService,
  ) {}
  async findUserByEmail(email: string) {
    return this.userModel.findOne({ email }).exec()
  }
  async registerUser(createUserDto: CreateUserDto) {
    const hashedPassword = await AuthService.hashPassword(
      createUserDto.password,
    )
    if (!hashedPassword) {
      throw new InternalServerErrorException()
    }

    const createdUser = new this.userModel({
      email: createUserDto.email,
      password: hashedPassword,
      displayName: createUserDto.displayName,
      posts: [],
      createdAt: Date.now(),
      verified: false,
    })
    const user = await createdUser.save()
    const { accessToken, refreshToken } = await this.authService.createTokens(
      user.id,
    )

    return { user, accessToken, refreshToken }
  }

  async login(loginDto: LoginDto) {
    const user = await this.findUserByEmail(loginDto.email)
    if (
      !user ||
      !(await AuthService.comparePasswords(loginDto.password, user.password))
    ) {
      throw new UnauthorizedException('Wrong credentials')
    }

    const { accessToken, refreshToken } = await this.authService.createTokens(
      user.id,
    )
    return { user, accessToken, refreshToken }
  }

  async refreshTokens(refreshTokensDto: RefreshTokensDto) {
    const { accessToken, refreshToken } = await this.authService.refreshTokens(
      refreshTokensDto.refreshToken,
    )
    return { accessToken, refreshToken }
  }

  async whoami(userId: string) {
    const user = await this.userModel.findById(userId)
    if (!user) throw new BadRequestException(`User ${userId} not found`)
    return user
  }

  async uploadProfilePic(userId: string, file: Buffer) {
    const filePath = `users/${userId}.webp`
    try {
      await this.bucket.file(filePath).save(file)
    } catch (e) {
      throw new InternalServerErrorException('Error while saving the file')
    }

    return this.userModel.findByIdAndUpdate(
      userId,
      {
        profilePic: filePath,
      },
      { new: true },
    )
  }

  async getProfilePic(userId: string) {
    try {
      const user = await this.userModel.findById(userId)
      const fileRef = this.bucket.file(user.profilePic)
      const file = await fileRef.download()
      return new StreamableFile(file[0])
    } catch (e) {
      throw new InternalServerErrorException(
        e.message ?? 'Error while retrieving the file',
      )
    }
  }

  async getUserBrief(userId: string) {
    const user = await this.userModel.findById(userId)
    if (!user) throw new BadRequestException('User not found')
    return {
      _id: user._id,
      displayName: user.displayName,
      profilePic: user.profilePic,
      verified: user.verified,
      postsCount: user.posts.length,
      followers: user.followers,
      following: user.following,
    }
  }

  async followUser(userId: string, userToFollowId: string) {
    const user = await this.userModel.findById(userId)
    await this.userModel.findByIdAndUpdate(userToFollowId, {
      ...(user.following.includes(new Types.ObjectId(userToFollowId))
        ? {
            $pull: { followers: userId },
          }
        : {
            $push: { followers: userId },
          }),
    })
    return this.userModel.findByIdAndUpdate(
      userId,
      {
        ...(user.following.includes(new Types.ObjectId(userToFollowId))
          ? {
              $pull: { following: userToFollowId },
            }
          : {
              $push: { following: userToFollowId },
            }),
      },
      { new: true },
    )
  }

  async deleteAccount(userId: string) {
    const user = await this.userModel.findById(userId)
    if (!user) throw new BadRequestException('User not found')

    if (user.profilePic !== undefined) {
      await this.bucket.file(user.profilePic).delete()
    }

    user.posts.map(async (postId) => {
      const post = await this.postModel.findById(postId)
      if (post.picture !== undefined) {
        await this.bucket.file(post.picture).delete()
      }
      await post.deleteOne()
    })

    await this.userModel.findByIdAndDelete(userId)

    return { message: 'User deleted' }
  }
}
