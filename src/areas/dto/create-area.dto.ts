import { IsString, IsNumber, IsNotEmpty, Min, Max } from 'class-validator';

export class CreateAreaDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsNumber()
  @Min(-90)
  @Max(90)
  latitude: number; // Enlem: -90 ile 90 arası

  @IsNumber()
  @Min(-180)
  @Max(180)
  longitude: number; // Boylam: -180 ile 180 arası

  @IsNumber()
  @Min(1)
  radius: number; // Yarıçap (metre cinsinden), minimum 1 metre
}
