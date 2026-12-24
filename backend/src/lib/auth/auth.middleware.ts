import passport from "passport";
import { Request, Response, NextFunction } from "express";

export const isAuthenticated = passport.authenticate('jwt', { session: false });

export const isResponsabile = (req: Request, res: Response, next: NextFunction) => {
    if (req.user?.role !== 'Responsabile') {
        res.status(403).json({ error: 'ForbiddenError', message: 'Accesso riservato ai responsabili' });
        return;
    }
    next();
};

export const isDipendente = (req: Request, res: Response, next: NextFunction) => {
    if (req.user?.role !== 'Dipendente') {
        res.status(403).json({ error: 'ForbiddenError', message: 'Accesso riservato ai dipendenti' });
        return;
    }
    next();
};
