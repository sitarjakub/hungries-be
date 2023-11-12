import {
  Injectable,
  InternalServerErrorException,
  UnauthorizedException,
} from '@nestjs/common'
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

  async createTokens(userId: string) {
    const accessExpiresIn = 60 * 60
    const accessToken = await this.jwtService.signAsync(
      { userId },
      {
        secret: process.env.ACCESS_SECRET,
        expiresIn: accessExpiresIn,
      },
    )

    const refreshExpiresIn = 60 * 60 * 24 * 14
    const refreshToken = await this.jwtService.signAsync(
      { userId },
      {
        secret: process.env.REFRESH_SECRET,
        expiresIn: refreshExpiresIn,
      },
    )

    return {
      accessToken: {
        token: accessToken,
        expiration: Date.now() + accessExpiresIn * 1000,
      },
      refreshToken: {
        token: refreshToken,
        expiration: Date.now() + refreshExpiresIn * 1000,
      },
    }
  }

  async refreshTokens(refreshToken: string) {
    const checkPayload = (payload: { [key: string]: unknown }) => {
      if (!payload.userId) throw new UnauthorizedException()
    }

    try {
      const payload = await this.jwtService.verifyAsync(refreshToken, {
        secret: process.env.REFRESH_SECRET,
      })
      checkPayload(payload)

      return this.createTokens(payload.userId)
    } catch {
      throw new UnauthorizedException()
    }
  }
}
