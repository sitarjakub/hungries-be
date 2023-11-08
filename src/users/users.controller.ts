import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common'
import { UsersService } from './users.service'
import { CreateUserDto } from './dto/create-user.dto'
import { LoginDto } from './dto/login.dto'
import { AuthGuard } from '../auth/auth.guard'
import { UserID } from '../auth/auth.decorator'

@Controller('users')
export class UsersController {
  constructor(private usersService: UsersService) {}

  @Post('register')
  async register(@Body() createUserDto: CreateUserDto) {
    return this.usersService.registerUser(createUserDto)
  }

  @Post('login')
  async login(@Body() loginDto: LoginDto) {
    return this.usersService.login(loginDto)
  }

  @UseGuards(AuthGuard)
  @Get('refresh-tokens')
  async refreshToken(@UserID() userId: string) {
    return this.usersService.refreshTokens(userId)
  }

  @UseGuards(AuthGuard)
  @Get('whoami')
  async whoami(@UserID() userId: string) {
    return this.usersService.whoami(userId)
  }
}
