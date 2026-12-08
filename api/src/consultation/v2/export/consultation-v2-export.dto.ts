import { ApiProperty } from "@nestjs/swagger";
import { ExportFichierResponse } from "../../export/consultation-export.dto";
import { PublicationRefV2Dto } from "../dto/projet-v2.dto";

export class ExportFichierV2Response extends ExportFichierResponse {
  @ApiProperty({
    type: PublicationRefV2Dto,
    description: "Publication du read-model dont le fichier est tiré : de quand datent les données.",
  })
  publication!: PublicationRefV2Dto;
}
