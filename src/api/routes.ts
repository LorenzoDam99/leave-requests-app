import { Router } from "express";
import authRouter from './auth/auth.router';
import userRouter from "./user/user.router";
import permitRouter from "./router/permesso.router";
import categorieRouter from "./router/categorie.router";

const router = Router();

router.use('/utenti', authRouter);
router.use('/users', userRouter);
router.use('/richieste', permitRouter);
router.use('/categorie', categorieRouter);

export default router;
