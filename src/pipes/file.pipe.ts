import { BadRequestException, Injectable, PipeTransform } from '@nestjs/common'
import * as sharp from 'sharp'

@Injectable()
export class ImagePipe implements PipeTransform<Express.Multer.File> {
  async transform(file: Express.Multer.File) {
    if (!file) throw new BadRequestException('No file provided')
    if (file.size > 30 * 1024 * 1024)
      throw new BadRequestException('File too large')

    return sharp(file.buffer).resize(1200).webp({ effort: 3 }).toBuffer()
  }
}
