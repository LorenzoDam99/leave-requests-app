import { IsEmail, IsIn, IsOptional, IsString, IsStrongPassword, IsUrl } from "class-validator";

export class AddUserDTO {
    @IsString()
    firstName: string;

    @IsString()
    lastName: string;

    @IsUrl()
    @IsOptional()
    picture?: string;

    @IsEmail()
    username: string;

    @IsString()
    @IsStrongPassword()
    password: string;

    @IsString()
    @IsIn(['Dipendente', 'Responsabile'])
    @IsOptional()
    role?: string;
}
