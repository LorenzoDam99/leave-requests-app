import { NextFunction, Response, Request } from "express";
import { TypedRequest, ParsedQs } from "../../lib/typed-request.interface";
import { CategorieService } from "../services/categorie.service";

const categorieSrv = new CategorieService();

export const listCategorie = async(
     req: Request,
    res: Response,
    next: NextFunction
    )=>{
        try{
            const list = await categorieSrv.list()
            return res.status(200).json(list);
        } catch (err) {
            return next(err);
        }
    }


export const categoriaById = async(req: TypedRequest<unknown, ParsedQs, { id: string }>,
    res: Response,
    next: NextFunction
    )=>{
        try{
            const permit = await categorieSrv.getById(req.params.id)
            return res.status(200).json(permit);
        } catch (err) {
            return next(err);
        }
    }