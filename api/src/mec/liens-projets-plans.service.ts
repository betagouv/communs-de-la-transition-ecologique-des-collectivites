import { Injectable } from "@nestjs/common";
import { DatabaseService } from "@database/database.service";
import { registreLiensProjetsPlans } from "@database/registre-schema";
import { CreateLienProjetPlanRequest, LienProjetPlanResponse } from "./dto/lien-projet-plan.dto";

// Sources of the projet and the plan in registre.liens_projets_plans, for the links sent by MEC.
export const PROJET_SOURCE_MEC = "communs-crte";
export const PLAN_SOURCE_TET = "tet";

export const STATUT_PROPOSE = "Proposé";

@Injectable()
export class LiensProjetsPlansService {
  constructor(private readonly dbService: DatabaseService) {}

  // Records the link, or confirms it again if it already exists: recu_le keeps the date of the
  // first call, modifie_le takes the date of the last one, and a soft deleted link is restored.
  async confirmer(request: CreateLienProjetPlanRequest): Promise<LienProjetPlanResponse> {
    const now = new Date();
    const [lien] = await this.dbService.database
      .insert(registreLiensProjetsPlans)
      .values({
        projetSource: PROJET_SOURCE_MEC,
        projetIdentifiantExterne: request.projetId,
        planSource: PLAN_SOURCE_TET,
        planIdentifiantExterne: request.planTetExternalId,
        statut: STATUT_PROPOSE,
        recuLe: now,
        modifieLe: now,
      })
      .onConflictDoUpdate({
        target: [
          registreLiensProjetsPlans.projetSource,
          registreLiensProjetsPlans.projetIdentifiantExterne,
          registreLiensProjetsPlans.planSource,
          registreLiensProjetsPlans.planIdentifiantExterne,
        ],
        set: { statut: STATUT_PROPOSE, modifieLe: now, supprimeLe: null },
      })
      .returning();

    return {
      projetId: lien.projetIdentifiantExterne,
      planTetExternalId: lien.planIdentifiantExterne,
      statut: lien.statut,
      recuLe: lien.recuLe,
      modifieLe: lien.modifieLe,
    };
  }
}
