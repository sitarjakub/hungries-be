import {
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
import { request } from 'express'

@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User.name) private userModel: Model<User>,
    private authService: AuthService,
  ) {}
  async findUserByEmail(email: string) {
    return this.userModel.findOne({ email })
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
    const token = await this.authService.createToken(user.id)

    return { user, token }
  }

  async login(loginDto: LoginDto) {
    const user = await this.findUserByEmail(loginDto.email)
    if (
      !user ||
      !(await AuthService.comparePasswords(loginDto.password, user.password))
    ) {
      throw new UnauthorizedException('Wrong credentials')
    }

    const token = await this.authService.createToken(user.id)
    return { user, token }
  }

  async refreshToken() {
    const token = await this.authService.createToken(request.get('userId'))
    return { token }
  }
}
