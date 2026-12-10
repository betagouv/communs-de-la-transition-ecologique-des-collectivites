import { BadRequestException } from "@nestjs/common";
import {
  ClassificationV2Dto,
  FinancementV2Dto,
  LienProjetFicheV2Dto,
  LienProjetPlanV2Dto,
  LocalisationV2Dto,
  ParticipationV2Dto,
  ProjetV2Dto,
  ProvenanceV2Dto,
} from "./dto/projet-v2.dto";

// Read-model rows come back as jsonb (`to_jsonb(row)`): numbers, ISO dates and arrays are already
// typed, whatever the column types of the ETL. A column the ETL has not (yet) published reads as
// null, a column this API does not list is never served (whitelist, fail-closed).
export type ReadModelRow = Record<string, unknown>;

/**
 * What a caller may read of the read-model: the `ouverture` values of the lines (row level, §7.1),
 * whether the level E fields are served (fields reserved to State services) and the sources of
 * the doctrine registry that are not open to the caller.
 */
export interface Acces {
  ouvertures: readonly string[];
  etat: boolean;
  interdites: readonly string[];
}

// Juridical category of a sole trader (§7.3).
export const CATEGORIE_PERSONNE_PHYSIQUE = "1000";

const camel = (column: string): string =>
  column.replace(/_([a-z])/g, (_, c: string) => c.toUpperCase()).replace(/Ht$/, "HT");

const pick = (row: ReadModelRow, columns: readonly string[]): Record<string, unknown> =>
  Object.fromEntries(columns.map((c) => [camel(c), row[c] ?? null]));

const list = (value: unknown): string[] => (Array.isArray(value) ? (value as string[]) : []);

const PROJET_P = [
  "id",
  "numero_projet",
  "nom",
  "description",
  "nature_objet",
  "nature_objet_origine",
  "nature_objet_confiance",
  "phase",
  "phase_statut",
  "phase_origine",
  "budget_previsionnel_ht",
  "budget_base",
  "budget_origine",
  "cout_realise_ht",
  "date_cout_realise",
  "date_debut_prevue",
  "date_fin_prevue",
  "date_debut_reelle",
  "date_fin_reelle",
  "porteur_categorie_juridique",
  "porteur_type_acteur",
  "maitre_ouvrage_delegue_siret",
  "collectivite_responsable_siren",
  "ouverture",
] as const;
const PROJET_LISTES = ["territoire_concerne", "identifiants_rnb", "identifiants_uai", "besoins"] as const;
const PROJET_E = ["priorisation"] as const;

const FINANCEMENT_P = [
  "id",
  "plan_financement_id",
  "financeur",
  "financeur_categorie",
  "instructeur",
  "programme",
  "aide_id",
  "payeur",
  "beneficiaire_categorie_juridique",
  "dispositif",
  "dispositif_code",
  "forme_aide",
  "finalite",
  "statut",
  "statut_source",
  "date_statut",
  "etat_engagement",
  "origine",
  "montant_demande",
  "montant_attribue",
  "montant_paye",
  "assiette_eligible_ht",
  "taux_aide",
  "date_depot",
  "date_decision",
  "annee_programmation",
  "reference_dossier",
  "numero_engagement_juridique",
  "reference_decision",
  "reference_autre",
  "ouverture",
] as const;
const FINANCEMENT_E = ["motif_cloture", "motif_cloture_confiance", "rang_priorite"] as const;

/** `COM-<INSEE>` and `DEP-<code>` entries of `implantation`; the departments of the communes are derived. */
export function splitImplantation(implantation: unknown): { communes: string[]; departements: string[] } {
  const communes: string[] = [];
  const departements = new Set<string>();
  for (const entry of list(implantation)) {
    if (entry.startsWith("COM-")) {
      const insee = entry.slice(4);
      communes.push(insee);
      departements.add(departementDeCommune(insee));
    } else if (entry.startsWith("DEP-")) {
      departements.add(entry.slice(4));
    }
  }
  return { communes, departements: [...departements].sort() };
}

/** Overseas departments (97x) and communities (98x) have three digits, Corsica starts with 2A or 2B. */
export function departementDeCommune(insee: string): string {
  return /^9[78]/.test(insee) ? insee.slice(0, 3) : insee.slice(0, 2);
}

export const estPersonnePhysique = (categorieJuridique: unknown): boolean =>
  categorieJuridique === CATEGORIE_PERSONNE_PHYSIQUE;

/** The read-model `porteur_siren` first (the only source for a SIREN-only publisher such as the DGCL), else the prefix of a well-formed SIRET. */
const sirenDuPorteur = (row: ReadModelRow): string | null => {
  if (typeof row.porteur_siren === "string" && /^\d{9}$/.test(row.porteur_siren)) return row.porteur_siren;
  return typeof row.porteur_siret === "string" && /^\d{14}$/.test(row.porteur_siret)
    ? row.porteur_siret.slice(0, 9)
    : null;
};

/** Project row → schema v1 object, without its nested resources. */
export function toProjetV2(row: ReadModelRow, acces: Acces): ProjetV2Dto {
  const { communes, departements } = splitImplantation(row.implantation);
  const physique = estPersonnePhysique(row.porteur_categorie_juridique);
  return {
    ...pick(row, PROJET_P),
    // §7.3: nothing identifies a sole trader, whose SIRET diffusibility the read-model does not carry
    porteurSiret: physique ? null : ((row.porteur_siret as string | null) ?? null),
    porteurSiren: physique ? null : sirenDuPorteur(row),
    porteurRna: physique ? null : ((row.porteur_rna as string | null) ?? null),
    communesImplantation: communes,
    departementsImplantation: departements,
    ...Object.fromEntries(PROJET_LISTES.map((c) => [camel(c), list(row[c])])),
    ...(acces.etat ? pick(row, PROJET_E) : {}),
    financements: [],
    provenances: [],
    classifications: [],
    localisations: [],
    participations: [],
    liensProjetsPlans: [],
    liensProjetsFiches: [],
  } as unknown as ProjetV2Dto;
}

export function toFinancementV2(row: ReadModelRow, provenances: ProvenanceV2Dto[], acces: Acces): FinancementV2Dto {
  const physique = estPersonnePhysique(row.beneficiaire_categorie_juridique);
  return {
    ...pick(row, FINANCEMENT_P),
    beneficiaireSiret: physique ? null : ((row.beneficiaire_siret as string | null) ?? null),
    beneficiaireRna: physique ? null : ((row.beneficiaire_rna as string | null) ?? null),
    ...(acces.etat ? pick(row, FINANCEMENT_E) : {}),
    provenances,
  } as unknown as FinancementV2Dto;
}

/** A natural person's address and coordinates are never served (§7.3), the commune is. */
export function toLocalisationV2(row: ReadModelRow, personnePhysique: boolean): LocalisationV2Dto {
  return {
    adresse: personnePhysique ? null : ((row.adresse as string | null) ?? null),
    banId: personnePhysique ? null : ((row.ban_id as string | null) ?? null),
    latitude: personnePhysique ? null : ((row.latitude as number | null) ?? null),
    longitude: personnePhysique ? null : ((row.longitude as number | null) ?? null),
    communeInsee: (row.commune_insee as string | null) ?? null,
    origine: (row.origine as string | null) ?? null,
    ouverture: row.ouverture as string,
  } as LocalisationV2Dto;
}

export const toProvenanceV2 = (row: ReadModelRow): ProvenanceV2Dto =>
  pick(row, [
    "provenance",
    "id_source",
    "apport",
    "rapprochement",
    "date_collecte",
    "ouverture",
  ]) as unknown as ProvenanceV2Dto;

export const toClassificationV2 = (row: ReadModelRow): ClassificationV2Dto =>
  pick(row, [
    "nomenclature",
    "code",
    "valeur",
    "origine",
    "confiance",
    "methode",
    "ouverture",
  ]) as unknown as ClassificationV2Dto;

export const toParticipationV2 = (row: ReadModelRow): ParticipationV2Dto =>
  pick(row, [
    "programme",
    "millesime",
    "vague",
    "code_programme",
    "statut",
    "origine",
    "ouverture",
  ]) as unknown as ParticipationV2Dto;

export const toLienPlanV2 = (row: ReadModelRow): LienProjetPlanV2Dto =>
  pick(row, [
    "plan_transition_id",
    "statut_lien",
    "origine",
    "date_lien",
    "ouverture",
  ]) as unknown as LienProjetPlanV2Dto;

export const toLienFicheV2 = (row: ReadModelRow): LienProjetFicheV2Dto =>
  pick(row, ["fiche_action_id", "statut_lien", "origine", "date_lien", "ouverture"]) as unknown as LienProjetFicheV2Dto;

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const isUuid = (value: string): boolean => UUID_REGEX.test(value);

// Opaque token: the walk is ordered by project id.
export const encodeCursorV2 = (id: string): string => Buffer.from(JSON.stringify({ i: id })).toString("base64url");

export function decodeCursorV2(token: string): string {
  let parsed: unknown;
  try {
    parsed = JSON.parse(Buffer.from(token, "base64url").toString("utf8"));
  } catch {
    throw new BadRequestException("cursor invalide");
  }
  const { i } = (parsed ?? {}) as { i?: unknown };
  if (typeof i !== "string" || !isUuid(i)) throw new BadRequestException("cursor invalide");
  return i;
}
