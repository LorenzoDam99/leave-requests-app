import { Types } from "mongoose";


export interface RichiestaPermesso {
  id: string;
  dataRichiesta?: Date;
  dataInizio?: Date;
  dataFine?: Date;

  categoriaId: Types.ObjectId; 
  motivazione?: string;
  stato?: string;

  userId: Types.ObjectId;
  dataValutazione?: Date;
  userIdValutatore?: Types.ObjectId;
}
