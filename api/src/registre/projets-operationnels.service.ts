import { Injectable } from "@nestjs/common";
import { ImmatriculerProjetOperationnelResponse } from "./dto/immatriculer-projet-operationnel.dto";

@Injectable()
export class ProjetsOperationnelsService {
  // Placeholder: nothing is persisted yet.
  immatriculer(): ImmatriculerProjetOperationnelResponse {
    return {};
  }
}
