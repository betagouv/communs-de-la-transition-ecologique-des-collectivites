import { ApiProperty } from "@nestjs/swagger";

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
