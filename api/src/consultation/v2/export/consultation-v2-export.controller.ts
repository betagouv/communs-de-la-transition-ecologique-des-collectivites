import { Controller, Get, Redirect, Req, UseGuards } from "@nestjs/common";
import { Request } from "express";
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from "@nestjs/swagger";
import { ApiKeyGuard } from "@/auth/api-key-guard";
import { ApiEndpointResponses } from "@/shared/decorator/api-response.decorator";
import { TrackApiUsage } from "@/shared/decorator/track-api-usage.decorator";
import { ConsultationV2ExportService } from "./consultation-v2-export.service";
import { ExportFichierV2Response } from "./consultation-v2-export.dto";

const EXPORT =
  "Export complet du read-model (schéma commun v1), régénéré chaque nuit après la publication de l'ETL : un fichier " +
  "JSON Lines compressé en gzip, un projet par ligne avec ses ressources liées imbriquées, au même format que " +
  "`GET /consultation/v2/projets` et avec les mêmes règles d'accès. Un service habilité aux données internes à " +
  "l'État reçoit le fichier `interne_etat` ; les autres reçoivent le fichier `opendata`, limité aux lignes " +
  "`ouvert`. Les provenances restreintes sont exclues des deux fichiers.";

@ApiBearerAuth()
@ApiTags("Consultation v2")
@Controller()
@UseGuards(ApiKeyGuard)
export class ConsultationV2ExportController {
  constructor(private readonly exportService: ConsultationV2ExportService) {}

  @TrackApiUsage()
  @Get("consultation/v2/export")
  @Redirect()
  @ApiOperation({
    summary: "Télécharger l'export complet du read-model",
    description:
      `${EXPORT} Répond par une redirection vers le fichier (lien valable 15 minutes), ` +
      "ex. `curl -L -H 'Authorization: Bearer <clé>' <api>/consultation/v2/export -o projets.ndjson.gz`.",
  })
  @ApiResponse({ status: 302, description: "Redirection vers le fichier" })
  @ApiResponse({ status: 503, description: "Export pas encore généré ou indisponible dans cet environnement" })
  async telecharger(@Req() request: Request): Promise<{ url: string; statusCode: number }> {
    const { url } = await this.exportService.fichier(request.serviceType!);
    return { url, statusCode: 302 };
  }

  @TrackApiUsage()
  @Get("consultation/v2/export/description")
  @ApiOperation({
    summary: "Décrire l'export complet : date de génération, publication source, taille, empreinte et lien",
    description: `${EXPORT} Permet de vérifier la fraîcheur du fichier avant de le télécharger.`,
  })
  @ApiEndpointResponses({ successStatus: 200, response: ExportFichierV2Response, description: "Fichier d'export" })
  description(@Req() request: Request): Promise<ExportFichierV2Response> {
    return this.exportService.fichier(request.serviceType!);
  }
}
