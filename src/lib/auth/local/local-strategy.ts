import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import { UserIdentityModel } from "./user-identity.model";
import * as bcrypt from "bcrypt";
import { User } from "../../../api/user/user.entity";

passport.use(
  new LocalStrategy(
    {
      usernameField: "username",
      passwordField: "password",
      session: false,
    },
    async (username, password, done) => {
      try {
        const identity = await UserIdentityModel
          .findOne({ "credentials.username": username })
           .populate<{ user: User }>("user");

        if (!identity) {
          done(null, false, { message: `username ${username} not found` });
          return;
        }

        const match = await bcrypt.compare(password, identity.credentials.hashedPassword);
        if (!match) {
          done(null, false, { message: "invalid password" });
          return;
        }
        // identity.user ora è un documento popolato (User)
        const userObj = (identity.user as any).toObject ? (identity.user as any).toObject() : identity.user;

        done(null, { ...userObj, username: identity.credentials.username });
      } catch (err) {
        done(err);
      }
    }
  )
);
