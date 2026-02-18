import { UserIdentityModel } from "../../lib/auth/local/user-identity.model";

export async function addToken(userId: string, refreshToken: string) {
  return UserIdentityModel.findOneAndUpdate(
    { user: userId as any }, 
    { refreshToken },
    { upsert: true, new: true }
  );
}
