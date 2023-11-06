import { Injectable, InternalServerErrorException } from '@nestjs/common'
import * as bcrypt from 'bcrypt'
import 'dotenv/config'
import * as process from 'process'
import { JwtService } from '@nestjs/jwt'

@Injectable()
export class AuthService {
  constructor(private jwtService: JwtService) {}
  static async hashPassword(password: string): Promise<string> {
    let saltRounds: number | undefined
    if (!(saltRounds = Number(process.env.BCRYPT_SALT_ROUNDS))) {
      throw new InternalServerErrorException()
    }
    const salt = await bcrypt.genSalt(saltRounds)
    return bcrypt.hash(password, salt)
  }
  static async comparePasswords(
    password: string,
    hash: string,
  ): Promise<boolean> {
    return bcrypt.compare(password, hash)
  }

  async createToken(userId: string): Promise<string> {
    return await this.jwtService.signAsync({ userId })
  }
}
