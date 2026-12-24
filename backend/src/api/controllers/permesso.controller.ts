import { NextFunction, Request, Response } from "express";
import { ParsedQs, TypedRequest } from "../../lib/typed-request.interface";
import { AddRichiestaPermessoDto, UpdateRichiestaDto } from "../dtos/richiestapermessoDto";
import { PermessoService } from "../services/permesso.service";

const permessoService = new PermessoService();

export const addPermit = async (
    req: TypedRequest<AddRichiestaPermessoDto>,
    res: Response,
    next: NextFunction
) => {
    try {
        const created = await permessoService.add(req.body, req.user!.id);
        return res.status(201).json(created);
    } catch (err) {
        return next(err);
    }
};

export const listPermit = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const list = req.user!.role === 'Responsabile'
            ? await permessoService.listAll()
            : await permessoService.list(req.user!.id);
        return res.status(200).json(list);
    } catch (err) {
        return next(err);
    }
};

export const getPermitById = async (
    req: TypedRequest<unknown, ParsedQs, { id: string }>,
    res: Response,
    next: NextFunction
) => {
    try {
        const permit = await permessoService.getById(req.params.id, req.user!);
        return res.status(200).json(permit);
    } catch (err) {
        return next(err);
    }
};

export const updatePermit = async (
    req: TypedRequest<UpdateRichiestaDto, ParsedQs, { id: string }>,
    res: Response,
    next: NextFunction
) => {
    try {
        const updated = await permessoService.updateDateById(
            req.params.id,
            req.user!.id,
            req.body.dataInizio,
            req.body.dataFine
        );
        return res.status(200).json(updated);
    } catch (err) {
        return next(err);
    }
};

export const deletePermit = async (
    req: TypedRequest<unknown, ParsedQs, { id: string }>,
    res: Response,
    next: NextFunction
) => {
    try {
        const message = await permessoService.deleteById(req.params.id, req.user!);
        return res.status(200).json({ message });
    } catch (err) {
        return next(err);
    }
};

export const getDaApprovare = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const list = await permessoService.getDaApprovare();
        return res.status(200).json(list);
    } catch (err) {
        return next(err);
    }
};

export const approvaPermit = async (
    req: TypedRequest<unknown, ParsedQs, { id: string }>,
    res: Response,
    next: NextFunction
) => {
    try {
        const updated = await permessoService.approva(req.params.id, req.user!.id);
        return res.status(200).json(updated);
    } catch (err) {
        return next(err);
    }
};

export const rifiutaPermit = async (
    req: TypedRequest<unknown, ParsedQs, { id: string }>,
    res: Response,
    next: NextFunction
) => {
    try {
        const updated = await permessoService.rifiuta(req.params.id, req.user!.id);
        return res.status(200).json(updated);
    } catch (err) {
        return next(err);
    }
};

export const getAggregato = async (
    req: TypedRequest<unknown, { mese?: string; anno?: string; dipendente?: string }>,
    res: Response,
    next: NextFunction
) => {
    try {
        const mese = req.query.mese ? parseInt(req.query.mese as string) : undefined;
        const anno = req.query.anno ? parseInt(req.query.anno as string) : undefined;
        const dipendente = req.query.dipendente as string | undefined;

        const result = await permessoService.getAggregato({ mese, anno, dipendente });
        return res.status(200).json(result);
    } catch (err) {
        return next(err);
    }
};
