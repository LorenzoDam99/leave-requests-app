import { NextFunction, Response, Request } from "express";
import userSrv, { UserExistError }  from "../user/user.service"; 
import { AddUserDTO } from "./auth.dto";
import { TypedRequest } from "../../lib/typed-request.interface";
import { omit, pick } from "lodash";
import passport from "passport";
import  jwt from "jsonwebtoken";
import { JWT_SECRET } from "../../lib/auth/jwt/jwt-strategy";
import { UserIdentityModel } from "../../lib/auth/local/user-identity.model";

export const add = async (
    req: TypedRequest<AddUserDTO>,
    res: Response, 
    next: NextFunction
) =>{
    try{
        const userData = omit(req.body, 'username', 'password');
        const credentialsData = pick(req.body, 'username', 'password')
        const newUser = await userSrv.add(userData, credentialsData);
        res.json(newUser);
    }
    catch(err){
        if (err instanceof UserExistError){
            res.status(400);
            res.json({
                error: err.name,
                message: err.message
            })
        }
        next(err)
    }
}

export const login = async (
    req: Request,
    res: Response,
    next: NextFunction)=> { 
        passport.authenticate('local', {session: false}, 
            async (err, user, info) =>{
                if(err){
                    next(err)
                    return;
                }
                if(!user){
                    res.status(401);
                    res.json({
                        error: 'LoginError',
                        message: info.message
                    });
                    return;
                }
                const token = jwt.sign(user, JWT_SECRET, {expiresIn: '15 seconds'}) 
                const refreshToken = jwt.sign(user, JWT_SECRET, {expiresIn:'5 minutes'})
                await UserIdentityModel.findOneAndUpdate({user: user.id}, {refreshToken}, {new:true})
                res.status(200);
                res.json({
                    user,
                    token,
                    refreshToken
                })
            }
        )(req,res,next) 
    } 
            
