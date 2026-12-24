import { existsSync } from 'fs';

if (existsSync('.env')) process.loadEnvFile('.env');

const secret = process.env.JWT_SECRET;
if (!secret) {
    throw new Error('JWT_SECRET mancante: copia .env.example in .env e imposta un valore');
}

export const JWT_SECRET: string = secret;
export const MONGODB_URI = process.env.MONGODB_URI ?? 'mongodb://localhost:27017/leave-requests';
export const PORT = Number(process.env.PORT ?? 3000);
