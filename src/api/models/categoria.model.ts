    import { Schema, model } from 'mongoose'; 
import { CategoriaPermesso } from '../interfaces/categoriapermesso.interface';


    const categoriaSchema = new Schema<CategoriaPermesso>({
        descrizione: { type: String, required: true, unique: true }, 

    });

    categoriaSchema.set('toJSON', {
        virtuals: true,
        transform: (_, ret: any ) => {
            delete ret._id;
            delete ret.__v;
            return ret;
        }
    });
    categoriaSchema.set('toObject', {
        virtuals: true,
        transform: (_, ret: any) => {
            delete ret._id;
            delete ret.__v;
            return ret;
        }
    });

  
    export const CategoriaModel = model<CategoriaPermesso>('Categoria', categoriaSchema)

