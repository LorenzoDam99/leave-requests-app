import { UserIdentityModel } from "../../lib/auth/local/user-identity.model";
import { User } from "./user.entity";
import {  UserModel } from "./user.model";
import * as bcrypt from 'bcrypt'  


export class UserExistError extends Error { 
    constructor(){
        super();
        this.name = 'UserExists';
        this.message = 'username already in use'
    }
}
export class UserService{ 

    async add(user: User, credentials: { username: string; password: string }): Promise<User> {
        const existingIdentity = await UserIdentityModel.findOne({ "credentials.username": credentials.username });
        if (existingIdentity) throw new UserExistError();

        const newUser = await UserModel.create({
            ...user,
            username: credentials.username,
        });

        const hashedPassword = await bcrypt.hash(credentials.password, 10);

        await UserIdentityModel.create({
            provider: "local",
            user: newUser._id,  
            credentials: {
            username: credentials.username,
            hashedPassword,
            },
        });

    return newUser;
    }
}

export default new UserService(); 