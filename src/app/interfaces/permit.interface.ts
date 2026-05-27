import { Categorie } from "./categorie.interface";
import { User } from "./user.entity";

export interface Permit {
  id: string;
  dataRichiesta?: Date;
  dataInizio?: Date;
  dataFine?: Date;
  categoriaId: Categorie | string;
  motivazione?: string;
  stato?: 'In attesa' | 'approvato' | 'rifiutato';
  userId: string | User;
  dataValutazione?: Date;
  userIdValutatore?: User | string;
}

export interface AddPermitPayload {
  categoriaId: string;
  dataInizio: Date;
  dataFine: Date;
  dataRichiesta?: Date;
  motivazione?: string;
}

export interface RichiestaAggregata {
  id: string;
  dataRichiesta: string;
  dataInizio: string;
  dataFine: string;
  giorni: number;
  stato: string;
  motivazione?: string;
  categoria: string;
  dataValutazione: string | null;
}

export interface AggregatoItem {
  utenteId: string;
  nome: string;
  cognome: string;
  email: string;
  totaleGiorniApprovati: number;
  totaleGiorniInAttesa: number;
  totaleGiorniRifiutati: number;
  richieste: RichiestaAggregata[];
}
