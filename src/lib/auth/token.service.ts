import { Error } from "mongoose";
import { UserIdentity } from "./local/user-identity.entity";
import { UserIdentityModel } from "./local/user-identity.model";

export class TokenService {
    async assignToken(userId: string, token: string): Promise<void>{
        const updated = UserIdentityModel.findByIdAndUpdate(userId, {$set: {refreshToken: token}}, {new:true})
        if (!updated){
            throw new Error("Failed to update refresh token");
        }
        
    }
}
export default new TokenService();