import { Controller, Headers, Post, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiTags } from "@nestjs/swagger";
import { ApiKeyGuard } from "@/auth/api-key-guard";
import { ApiEndpointResponses } from "@/shared/decorator/api-response.decorator";
import { ImmatriculerProjetOperationnelResponse } from "./dto/immatriculer-projet-operationnel.dto";
import { ProjetsOperationnelsService } from "./projets-operationnels.service";

// TODO: setup a  realistic Throttle
@ApiBearerAuth()
@ApiTags("Registre")
@Controller("api/v1/registre/projets_operationnels")
@UseGuards(ApiKeyGuard)
export class ProjetsOperationnelsController {
  constructor(private readonly projetsOperationnelsService: ProjetsOperationnelsService) {}

  @Post("immatriculer")
  @ApiOperation({
    summary: "Immatriculer un projet opérationnel",
    description: "Permet de demander à immatriculer un projet opérationnel",
  })
  @ApiEndpointResponses({
    successStatus: 201,
    response: ImmatriculerProjetOperationnelResponse,
    description: "Projet opérationnel immatriculé",
  })
  async immatriculer(@Headers("authorization") authorization: string): Promise<ImmatriculerProjetOperationnelResponse> {
    // ApiKeyGuard has already checked that the header has the "Bearer <key>" format.
    const apiKey = authorization.split(" ")[1];
    return this.projetsOperationnelsService.immatriculer(apiKey);
  }
}
