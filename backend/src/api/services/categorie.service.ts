import { CategoriaPermesso } from "../interfaces/categoriapermesso.interface";
import { CategoriaModel } from "../models/categoria.model";

export class CategorieService {


    async getById(id: string): Promise<CategoriaPermesso>{
        const cat = await CategoriaModel.findById(id)
        if (!cat)

            throw new Error("Non è stato trovata la categoria")
        return cat
    }

    async list(): Promise<CategoriaPermesso[]>{
        const cats = await CategoriaModel.find()
        return cats
    }

}