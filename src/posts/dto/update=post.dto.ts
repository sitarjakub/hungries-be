import { IsNotEmpty } from 'class-validator'

export class UpdatePostDto {
  name: string
  description: string

  @IsNotEmpty()
  ingredients: string[]

  @IsNotEmpty()
  tags: string[]
}
