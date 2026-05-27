import { Types } from "mongoose";
import { User } from "../../../api/user/user.entity";

export type UserIdentity = {
  provider: string;
  credentials: {
    username: string;
    hashedPassword: string;
  };
  user: Types.ObjectId;  
  refreshToken?: string;
};

export type UserIdentityPopulated = Omit<UserIdentity, "user"> & { user: User };
