import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  StreamableFile,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common'
import { UsersService } from './users.service'
import { CreateUserDto } from './dto/create-user.dto'
import { LoginDto } from './dto/login.dto'
import { AuthGuard } from '../auth/auth.guard'
import { UserID } from '../auth/auth.decorator'
import { FileInterceptor } from '@nestjs/platform-express'
import { RefreshTokensDto } from './dto/refresh-tokens.dto'
import { ImagePipe } from '../pipes/file.pipe'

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

  @Post('refresh-tokens')
  async refreshToken(@Body() refreshTokensDto: RefreshTokensDto) {
    return this.usersService.refreshTokens(refreshTokensDto)
  }

  @UseGuards(AuthGuard)
  @Get('whoami')
  async whoami(@UserID() userId: string) {
    return this.usersService.whoami(userId)
  }

  @Post('profile-picture')
  @UseGuards(AuthGuard)
  @UseInterceptors(FileInterceptor('upload'))
  uploadFile(@UserID() userId: string, @UploadedFile(ImagePipe) file: Buffer) {
    return this.usersService.uploadProfilePic(userId, file)
  }
  @Get(':id/profile-picture')
  getFile(@Param('id') userId: string): Promise<StreamableFile> {
    return this.usersService.getProfilePic(userId)
  }

  @Get(':id')
  getUserBrief(@Param('id') userId: string) {
    return this.usersService.getUserBrief(userId)
  }

  @Post(':id/follow')
  @UseGuards(AuthGuard)
  followUser(@UserID() userId: string, @Param('id') followId: string) {
    return this.usersService.followUser(userId, followId)
  }

  @Delete()
  @UseGuards(AuthGuard)
  deleteAccount(@UserID() userId: string) {
    return this.usersService.deleteAccount(userId)
  }
}
