// user-identity.entity.ts (o dove tieni i tipi)
import { Types } from "mongoose";
import { User } from "../../../api/user/user.entity";

export type UserIdentity = {
  provider: string;
  credentials: {
    username: string;
    hashedPassword: string;
  };
  user: Types.ObjectId;      // <-- qui: a DB è ObjectId
  refreshToken?: string;
};

export type UserIdentityPopulated = Omit<UserIdentity, "user"> & { user: User };
