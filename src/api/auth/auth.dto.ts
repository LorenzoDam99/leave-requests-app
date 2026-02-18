import { IsEmail, IsString, isStrongPassword, IsStrongPassword, IsUrl, Matches } from "class-validator";

export class AddUserDTO { // è la prima cosa che faccio, lo ho spostato in questa cartella da user perché nel userService non lo uso
    @IsString()
    firstName: string;
    @IsString()
    lastName: string;
    @IsUrl()
    picture: string;
    @IsEmail()
    username: string;
    
    /* @Matches(  //oppure uso @IsStrongPassword
    new RegExp("^(?=.[a-z])(?=.[A-Z])(?=.\d)(?=.[@$!%?&])[A-Za-z\d@$!%?&]{8,}$"),
    {
        message: "deve contenere 1 upper case, 1 lower case, 1 carattere speciale, 1 numero"
        }
        )*/
    @IsString()
    @IsStrongPassword()
    password: string;  
}