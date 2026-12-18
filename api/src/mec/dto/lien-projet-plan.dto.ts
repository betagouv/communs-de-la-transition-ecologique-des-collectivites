import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsString } from "class-validator";

export class CreateLienProjetPlanRequest {
  @ApiProperty({ description: "Identifiant du projet dans Aides-territoires / MEC", example: "asdfasdf" })
  @IsString()
  @IsNotEmpty()
  projetId!: string;

  @ApiProperty({
    description:
      "Identifiant du PCAET dans Territoires en Transitions : champ `pcaet.tetExternalId` de " +
      "GET /projets/mec/{externalId}/plans-territoire",
    example: "oewiruweor",
  })
  @IsString()
  @IsNotEmpty()
  planTetExternalId!: string;
}

export class LienProjetPlanResponse {
  @ApiProperty({ description: "Identifiant du projet dans Aides-territoires / MEC", example: "asdfasdf" })
  projetId!: string;

  @ApiProperty({ description: "Identifiant du PCAET dans Territoires en Transitions", example: "oewiruweor" })
  planTetExternalId!: string;

  @ApiProperty({
    description: "Statut du lien entre le projet et le plan",
    enum: ["Proposé", "Confirmé", "Infirmé", "Supprimé"],
    example: "Confirmé",
  })
  statut!: string;

  @ApiProperty({ description: "Date de la première réception du lien", example: "2026-12-18T10:00:00.000Z" })
  recuLe!: Date;

  @ApiProperty({ description: "Date de la dernière modification du lien", example: "2026-12-18T10:00:00.000Z" })
  modifieLe!: Date;
}
