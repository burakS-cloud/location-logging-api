import { IsNotEmpty, IsNumber, IsString, Max, Min } from 'class-validator';

export class CreateLocationDto {
  @IsString()
  @IsNotEmpty()
  userId: string; // Kullanıcı ID'si

  @IsNumber()
  @Min(-90)
  @Max(90)
  latitude: number; // Enlem

  @IsNumber()
  @Min(-180)
  @Max(180)
  longitude: number; // Boylam
}
