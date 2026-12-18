import { Body, Controller, Post, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiTags } from "@nestjs/swagger";
import { ApiKeyGuard } from "@/auth/api-key-guard";
import { ApiEndpointResponses } from "@/shared/decorator/api-response.decorator";
import { TrackApiUsage } from "@/shared/decorator/track-api-usage.decorator";
import { CreateLienProjetPlanRequest, LienProjetPlanResponse } from "./dto/lien-projet-plan.dto";
import { LiensProjetsPlansService } from "./liens-projets-plans.service";

@ApiBearerAuth()
@ApiTags("MEC")
@Controller("mec/decisions")
@UseGuards(ApiKeyGuard)
export class LiensProjetsPlansController {
  constructor(private readonly liensProjetsPlansService: LiensProjetsPlansService) {}

  @TrackApiUsage()
  @Post("lienProjetPlan")
  @ApiOperation({
    summary: "Confirmer le lien entre un projet MEC et un PCAET",
    description:
      "Enregistre la décision d'un utilisateur MEC de rattacher un projet à un PCAET de Territoires en " +
      "Transitions. Un seul lien par couple projet-PCAET : un nouvel appel pour le même couple le confirme à " +
      "nouveau (date de modification mise à jour, lien supprimé restauré).",
  })
  @ApiEndpointResponses({
    successStatus: 201,
    response: LienProjetPlanResponse,
    description: "Lien entre le projet et le PCAET confirmé",
  })
  async create(@Body() request: CreateLienProjetPlanRequest): Promise<LienProjetPlanResponse> {
    return this.liensProjetsPlansService.confirmer(request);
  }
}
