
import { UserIdentity } from "../../lib/auth/local/user-identity.entity";
import { UserIdentityModel } from "../../lib/auth/local/user-identity.model";


export async function addToken(refreshToken) {

    return UserIdentityModel.findOneAndUpdate()
    
}