import { Types } from "mongoose";
import { AddRichiestaPermessoDto } from "../dtos/richiestapermessoDto";
import { RichiestaPermesso } from "../interfaces/richiestapermesso.interface";
import { RichiestaPermessoModel } from "../models/richiestapermesso.model";
import { User } from "../user/user.entity";

export class PermessoService {

    async add(dto: AddRichiestaPermessoDto, userId: string): Promise<RichiestaPermesso> {
        const created = await RichiestaPermessoModel.create({
            ...dto,
            userId: new Types.ObjectId(userId),
            stato: 'In attesa',
            dataRichiesta: dto.dataRichiesta ?? new Date(),
        });
        return created;
    }

    async list(userId: string): Promise<RichiestaPermesso[]> {
        return RichiestaPermessoModel.find({ userId })
            .populate('userIdValutatore')
            .populate('categoriaId');
    }

    async listAll(): Promise<RichiestaPermesso[]> {
        return RichiestaPermessoModel.find()
            .populate('userId')
            .populate('userIdValutatore')
            .populate('categoriaId');
    }

    async getDaApprovare(): Promise<RichiestaPermesso[]> {
        return RichiestaPermessoModel.find({ stato: 'In attesa' })
            .populate('userId')
            .populate('categoriaId');
    }

    async getById(id: string, user: User): Promise<RichiestaPermesso> {
        const existing = await RichiestaPermessoModel.findById(id);
        if (!existing) throw new Error("Permesso non trovato");
        if (user.role !== 'Responsabile' && String(existing.userId) !== user.id) {
            throw new Error("Non autorizzato: la richiesta non appartiene all'utente");
        }
        return this.populateAll(existing);
    }

    // Il frontend mostra dipendente, valutatore e categoria: servono gli oggetti, non solo gli id
    private populateAll(permit: any): Promise<RichiestaPermesso> {
        return permit.populate(['userId', 'userIdValutatore', 'categoriaId']);
    }

    async updateDateById(id: string, userId: string, dataInizio?: Date, dataFine?: Date): Promise<RichiestaPermesso> {
        const existing = await RichiestaPermessoModel.findById(id);
        if (!existing) throw new Error("Permesso non trovato");
        if (String(existing.userId) !== userId) throw new Error("Non autorizzato: la richiesta non appartiene all'utente");
        if (existing.stato !== 'In attesa') throw new Error("La richiesta non è modificabile: non è in stato 'In attesa'");

        const update: Partial<{ dataInizio: Date; dataFine: Date }> = {};
        if (dataInizio) update.dataInizio = dataInizio;
        if (dataFine) update.dataFine = dataFine;

        const updated = await RichiestaPermessoModel.findByIdAndUpdate(id, update, { new: true, runValidators: true });
        return updated!;
    }

    async approva(id: string, valutatoreId: string): Promise<RichiestaPermesso> {
        const existing = await RichiestaPermessoModel.findById(id);
        if (!existing) throw new Error("Permesso non trovato");

        const updated = await RichiestaPermessoModel.findByIdAndUpdate(
            id,
            {
                stato: 'approvato',
                userIdValutatore: new Types.ObjectId(valutatoreId),
                dataValutazione: new Date(),
            },
            { new: true }
        );
        return this.populateAll(updated!);
    }

    async rifiuta(id: string, valutatoreId: string): Promise<RichiestaPermesso> {
        const existing = await RichiestaPermessoModel.findById(id);
        if (!existing) throw new Error("Permesso non trovato");
        if (existing.stato !== 'In attesa') throw new Error("Solo le richieste in attesa possono essere rifiutate");

        const updated = await RichiestaPermessoModel.findByIdAndUpdate(
            id,
            {
                stato: 'rifiutato',
                userIdValutatore: new Types.ObjectId(valutatoreId),
                dataValutazione: new Date(),
            },
            { new: true }
        );
        return this.populateAll(updated!);
    }

    // Il responsabile elimina le richieste approvate, il dipendente le proprie ancora in attesa
    async deleteById(id: string, user: User): Promise<string> {
        const existing = await RichiestaPermessoModel.findById(id);
        if (!existing) throw new Error("Permesso non trovato");
        if (user.role === 'Responsabile') {
            if (existing.stato !== 'approvato') throw new Error("Solo le richieste approvate possono essere eliminate");
        } else {
            if (String(existing.userId) !== user.id) throw new Error("Non autorizzato: la richiesta non appartiene all'utente");
            if (existing.stato !== 'In attesa') throw new Error("Solo le richieste in attesa possono essere eliminate");
        }

        await RichiestaPermessoModel.findByIdAndDelete(id);
        return "Permesso eliminato";
    }

    async getAggregato(filters: { mese?: number; anno?: number; dipendente?: string }): Promise<any[]> {
        const matchBase: any = {};

        if (filters.dipendente) {
            matchBase.userId = new Types.ObjectId(filters.dipendente);
        }

        if (filters.anno !== undefined) {
            const mese = filters.mese;
            const anno = filters.anno;
            const startDate = mese !== undefined ? new Date(anno, mese - 1, 1) : new Date(anno, 0, 1);
            const endDate = mese !== undefined ? new Date(anno, mese, 1) : new Date(anno + 1, 0, 1);
            matchBase.dataInizio = { $gte: startDate, $lt: endDate };
        } else if (filters.mese !== undefined) {
            matchBase.$expr = { $eq: [{ $month: '$dataInizio' }, filters.mese] };
        }

        const giorniMs = 1000 * 60 * 60 * 24;
        const durataGiorni = {
            $divide: [{ $subtract: ['$dataFine', '$dataInizio'] }, giorniMs]
        };

        return RichiestaPermessoModel.aggregate([
            { $match: matchBase },
            // Risolve la categoria per includerla nel dettaglio di ogni richiesta
            {
                $lookup: {
                    from: 'categorias',
                    localField: 'categoriaId',
                    foreignField: '_id',
                    as: 'categoria'
                }
            },
            {
                $unwind: { path: '$categoria', preserveNullAndEmptyArrays: true }
            },
            // Raggruppa per dipendente: accumula i totali e l'array delle richieste singole
            {
                $group: {
                    _id: '$userId',
                    totaleGiorniApprovati: {
                        $sum: { $cond: [{ $eq: ['$stato', 'approvato'] }, durataGiorni, 0] }
                    },
                    totaleGiorniInAttesa: {
                        $sum: { $cond: [{ $eq: ['$stato', 'In attesa'] }, durataGiorni, 0] }
                    },
                    totaleGiorniRifiutati: {
                        $sum: { $cond: [{ $eq: ['$stato', 'rifiutato'] }, durataGiorni, 0] }
                    },
                    richieste: {
                        $push: {
                            id: { $toString: '$_id' },
                            dataRichiesta: '$dataRichiesta',
                            dataInizio: '$dataInizio',
                            dataFine: '$dataFine',
                            giorni: durataGiorni,
                            stato: '$stato',
                            motivazione: '$motivazione',
                            categoria: '$categoria.descrizione',
                            dataValutazione: '$dataValutazione'
                        }
                    }
                }
            },
            // Porta i dati dell'utente
            {
                $lookup: {
                    from: 'users',
                    localField: '_id',
                    foreignField: '_id',
                    as: 'utente'
                }
            },
            { $unwind: '$utente' },
            {
                $project: {
                    _id: 0,
                    utenteId: { $toString: '$_id' },
                    nome: '$utente.firstName',
                    cognome: '$utente.lastName',
                    email: '$utente.username',
                    totaleGiorniApprovati: 1,
                    totaleGiorniInAttesa: 1,
                    totaleGiorniRifiutati: 1,
                    richieste: 1
                }
            },
            { $sort: { cognome: 1, nome: 1 } }
        ]);
    }
}
