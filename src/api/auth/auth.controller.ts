import { NextFunction, Response, Request } from "express";
import userSrv, { UserExistError } from "../user/user.service";
import { AddUserDTO } from "./auth.dto";
import { TypedRequest } from "../../lib/typed-request.interface";
import { omit, pick } from "lodash";
import passport from "passport";
import jwt from "jsonwebtoken";
import { JWT_SECRET } from "../../lib/auth/jwt/jwt-strategy";
import { UserIdentityModel } from "../../lib/auth/local/user-identity.model";
import { Types } from "mongoose";

type AccessPayload = { sub: string; username: string };
type RefreshPayload = { sub: string };

const ACCESS_EXPIRES_IN = "15m";
const REFRESH_EXPIRES_IN = "7d";

function signAccessToken(user: any) {
  const payload: AccessPayload = {
    sub: String(user.id ?? user._id),
    username: user.username,
  };
  return jwt.sign(payload, JWT_SECRET, { expiresIn: ACCESS_EXPIRES_IN });
}

function signRefreshToken(userId: string) {
  const payload: RefreshPayload = { sub: userId };
  return jwt.sign(payload, JWT_SECRET, { expiresIn: REFRESH_EXPIRES_IN });
}

export const add = async (
  req: TypedRequest<AddUserDTO>,
  res: Response,
  next: NextFunction
) => {
  try {
    const userData = omit(req.body, "password");
    const credentialsData = pick(req.body, "username", "password");
    const newUser = await userSrv.add(userData, credentialsData);
    res.json(newUser);
  } catch (err) {
    if (err instanceof UserExistError) {
      res.status(400).json({
        error: err.name,
        message: err.message,
      });
      return;
    }
    next(err);
  }
};

export const login = (req: Request, res: Response, next: NextFunction) => {
  passport.authenticate(
    "local",
    { session: false },
    async (err: any, user: any, info: any) => {
      if (err) return next(err);

      if (!user) {
        res.status(401).json({
          error: "LoginError",
          message: info?.message ?? "Invalid credentials",
        });
        return;
      }

      const userId = String(user.id ?? user._id);

      const token = signAccessToken(user);
      const refreshToken = signRefreshToken(userId);
      const userObjectId = new Types.ObjectId(userId);

      await UserIdentityModel.findOneAndUpdate(
        { user: userObjectId},
        { refreshToken },
        { upsert: true, new: true }
      ); // upsert è importante per creare il record se manca [web:441]

      res.status(200).json({
        user,
        token,
        refreshToken,
      });
    }
  )(req, res, next);
};

export const refresh = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { refreshToken } = req.body as { refreshToken?: string };

    if (!refreshToken) {
      res.status(400).json({ error: "RefreshError", message: "Missing refreshToken" });
      return;
    }

    // 1) verifica firma + exp del refresh token
    const decoded = jwt.verify(refreshToken, JWT_SECRET) as RefreshPayload;
    const userId = String(decoded.sub);
    const userObjectId = new Types.ObjectId(userId);

    // 2) controlla che il refresh token sia quello salvato a DB
    const identity = await UserIdentityModel.findOne({ user: userObjectId });
    if (!identity || identity.refreshToken !== refreshToken) {
      res.status(401).json({ error: "RefreshError", message: "Invalid refresh token" });
      return;
    }

    // 3) emetti nuovi token (rotation refresh)
   const newAccess = jwt.sign({ sub: userId }, JWT_SECRET, { expiresIn: ACCESS_EXPIRES_IN });
    const newRefresh = signRefreshToken(userId);

    await UserIdentityModel.findOneAndUpdate(
        { user: userObjectId },
        { refreshToken: newRefresh },
        { new: true }
    );

    res.status(200).json({ token: newAccess, refreshToken: newRefresh });
    } catch (err) {
        next(err);
    }
};
