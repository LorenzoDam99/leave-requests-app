import { Schema, model } from 'mongoose';
import { User } from './user.entity';

const userSchema = new Schema<User>({
    username: { type: String, required: true, unique: true },
    firstName: String,
    lastName: String,
    picture: String,
    role: { type: String, enum: ['Dipendente', 'Responsabile'], default: 'Dipendente' }
});

userSchema.set('toJSON', {
    virtuals: true,
    transform: (_, ret: any) => {
        delete ret._id;
        delete ret.__v;
        return ret;
    }
});
userSchema.set('toObject', {
    virtuals: true,
    transform: (_, ret: any) => {
        delete ret._id;
        delete ret.__v;
        return ret;
    }
});

userSchema.virtual('fullName').get(function () {
    return `${this.firstName} ${this.lastName}`;
});

export const UserModel = model<User>('User', userSchema);
