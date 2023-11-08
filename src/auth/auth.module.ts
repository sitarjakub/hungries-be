import { Module } from '@nestjs/common'
import { JwtModule } from '@nestjs/jwt'
import 'dotenv/config'
import * as process from 'process'
import { AuthService } from './auth.service'
@Module({
  imports: [
    JwtModule.register({
      secret: process.env.ACCESS_SECRET,
    }),
  ],
  providers: [AuthService],
  exports: [AuthService],
})
export class AuthModule {}
