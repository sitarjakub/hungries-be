import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  UnauthorizedException,
} from '@nestjs/common'
import { InjectModel } from '@nestjs/mongoose'
import { User } from '../schemas/user.schema'
import { Model } from 'mongoose'
import { CreateUserDto } from './dto/create-user.dto'
import { AuthService } from '../auth/auth.service'
import { LoginDto } from './dto/login.dto'

@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User.name) private userModel: Model<User>,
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

  async refreshTokens(userId: string) {
    const token = await this.authService.createTokens(userId)
    return { token }
  }

  async whoami(userId: string) {
    const user = await this.userModel.findById(userId)
    if (!user) throw new BadRequestException(`User ${userId} not found`)
    return user
  }
}
