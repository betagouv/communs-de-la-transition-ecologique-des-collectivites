import { Controller, Post } from "@nestjs/common";
import { ApiOperation, ApiTags } from "@nestjs/swagger";
import { ApiEndpointResponses } from "@/shared/decorator/api-response.decorator";
import { ImmatriculerProjetOperationnelResponse } from "./dto/immatriculer-projet-operationnel.dto";
import { ProjetsOperationnelsService } from "./projets-operationnels.service";

@ApiTags("Registre")
@Controller("api/v1/registre/projets_operationnels")
export class ProjetsOperationnelsController {
  constructor(private readonly projetsOperationnelsService: ProjetsOperationnelsService) {}

  @Post("immatriculer")
  @ApiOperation({
    summary: "Immatriculer un projet opérationnel",
    description: "Point d'entrée provisoire : répond 201 avec un objet vide, sans rien enregistrer.",
  })
  @ApiEndpointResponses({
    successStatus: 201,
    response: ImmatriculerProjetOperationnelResponse,
    description: "Projet opérationnel immatriculé",
  })
  immatriculer(): ImmatriculerProjetOperationnelResponse {
    return this.projetsOperationnelsService.immatriculer();
  }
}
