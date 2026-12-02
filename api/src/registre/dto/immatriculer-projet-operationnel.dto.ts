import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { IsInt, IsNotEmpty, IsOptional, IsString } from "class-validator";

export class ImmatriculerProjetOperationnelRequest {
  @ApiProperty({ description: "Nom du projet", example: "Rénovation énergétique de l'école primaire" })
  @IsString()
  @IsNotEmpty()
  nom!: string;

  @ApiPropertyOptional({
    description: "Description du projet",
    example: "Isolation des combles et remplacement de la chaudière fioul par une pompe à chaleur.",
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ description: "Budget prévisionnel hors taxes, en euros", example: 250000, type: "integer" })
  @IsOptional()
  @IsInt()
  budgetPrevisionnelHT?: number;
}

export class ImmatriculerProjetOperationnelResponse {
  @ApiProperty({
    description:
      "Numéro d'immatriculation du projet : 9 caractères Crockford base32, suivis d'un caractère de contrôle " +
      "(Luhn mod 32) qui permet de détecter une erreur de saisie.",
    example: "N6F8K96R0N",
    pattern: "^[0-9A-HJKMNP-TV-Z]{10}$",
  })
  numero!: string;
}
