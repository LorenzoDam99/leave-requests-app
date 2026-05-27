import { Type } from "class-transformer";
import { IsDate, IsMongoId, IsOptional, IsString } from "class-validator";

export class AddRichiestaPermessoDto {
    @IsOptional()
    @IsDate()
    @Type(() => Date)
    dataRichiesta?: Date;

    @IsDate()
    @Type(() => Date)
    dataInizio: Date;

    @IsDate()
    @Type(() => Date)
    dataFine: Date;

    @IsMongoId()
    categoriaId: string;

    @IsString()
    @IsOptional()
    motivazione?: string;
}

export class UpdateRichiestaDto {
    @IsOptional()
    @IsDate()
    @Type(() => Date)
    dataInizio?: Date;

    @IsOptional()
    @IsDate()
    @Type(() => Date)
    dataFine?: Date;
}
