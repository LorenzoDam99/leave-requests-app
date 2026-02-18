import passport, { Passport } from "passport";
import { Strategy as LocalStrategy } from "passport-local"
import { UserIdentityModel } from "./user-identity.model";
import * as bcrypt from "bcrypt"


passport.use(  
    new LocalStrategy({  
        usernameField: 'username',
        passwordField: 'password',
        session: false  

    },
    async (username, IsStrongPassword, done) => {
        try {
            const identity = await UserIdentityModel.findOne({ 'credentials.username': username });
            if (!identity) { 
                done(null, false, { message: `username ${username} not found` });
                return
            } 
            const match = await bcrypt.compare(IsStrongPassword, identity.credentials.hashedPassword)
            if (match) {
                done(null, {...identity.toObject().user, username: identity.credentials.username});
                return
            }
            done(null, false, { message: 'invalid password' }) 
        } catch (err) {
            done(err)
        }
    }
))