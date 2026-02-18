import { Types } from "mongoose";
import { UserIdentityModel } from "./local/user-identity.model";

export class TokenService {
  async assignToken(userId: string, token: string): Promise<void> {
    const userObjectId = new Types.ObjectId(userId);

    const updated = await UserIdentityModel.findOneAndUpdate(
      { user: userObjectId },
      { $set: { refreshToken: token } },
      { new: true, upsert: true }
    );

    if (!updated) {
      throw new Error("Failed to update refresh token");
    }
  }
}

export default new TokenService();
