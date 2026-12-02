import { ApiProperty } from "@nestjs/swagger";

// Current values of a projet opérationnel: for each field, the value of its most recent update.
// A field that was never sent is null.
export class ProjetOperationnelResponse {
  @ApiProperty({ description: "Nom du projet", example: "Rénovation énergétique de l'école primaire" })
  nom!: string;

  @ApiProperty({
    description: "Description du projet, null si elle n'a jamais été renseignée",
    example: "Isolation des combles et remplacement de la chaudière fioul par une pompe à chaleur.",
    type: String,
    nullable: true,
  })
  description!: string | null;

  @ApiProperty({
    description: "Budget prévisionnel hors taxes, en euros, null s'il n'a jamais été renseigné",
    example: 250000,
    type: "integer",
    nullable: true,
  })
  budgetPrevisionnelHT!: number | null;
}
