    import { Schema, SchemaType, SchemaTypes, model } from 'mongoose'; 
import { RichiestaPermesso } from '../interfaces/richiestapermesso.interface';

    const permessoSchema = new Schema<RichiestaPermesso>({
        dataRichiesta: Date,
        dataInizio: Date,
        dataFine: Date,
        categoriaId: { type: SchemaTypes.ObjectId, ref: 'Categoria' },
        motivazione: String,
        stato: String,
        userId: { type: SchemaTypes.ObjectId, ref: 'User' },
        dataValutazione: Date,
        userIdValutatore: { type: SchemaTypes.ObjectId, ref: 'User' }
});

    permessoSchema.set('toJSON', {
        virtuals: true,
        transform: (_, ret: any ) => {
            delete ret._id;
            delete ret.__v;
            return ret;
        }
    });
    permessoSchema.set('toObject', {
        virtuals: true,
        transform: (_, ret: any) => {
            delete ret._id;
            delete ret.__v;
            return ret;
        }
    });

   
    export const RichiestaPermessoModel = model<RichiestaPermesso>('Permesso', permessoSchema)

