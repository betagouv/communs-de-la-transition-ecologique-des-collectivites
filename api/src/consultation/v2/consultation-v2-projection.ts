import { BadRequestException } from "@nestjs/common";

// Read-model rows come back as jsonb (`to_jsonb(row)`): numbers, ISO dates, arrays and objects are
// already typed, whatever the column types of the ETL.
export type ReadModelRow = Record<string, unknown>;

/**
 * What a caller may read of the read-model: the `ouverture` values of the lines (row level, §7.1),
 * whether the fields reserved to State services are served, and the sources of the doctrine
 * registry that are not open to the caller.
 */
export interface Acces {
  ouvertures: readonly string[];
  etat: boolean;
  interdites: readonly string[];
}

/** Who may read a column: every caller allowed to see the line, or State services only (`interne_etat`). */
export type Niveau = "tous" | "etat";

/**
 * Diffusion profile of the v2: for each read-model table, the columns served and who may read each.
 * A whitelist: a column the ETL publishes and this table does not list is never served; a listed
 * column the read-model does not publish is left out. Level `etat` (decision of 11/12/2026): the
 * Instruction module (schema v1 B, line 128) and the fields of the internal model the ETL keeps
 * (line 181). The keys to the parent object (`projet_operationnel_id`…) are not listed: the
 * resources are nested in their project.
 */
export const PROFIL_DIFFUSION = {
  projets_operationnels: {
    id: "tous",
    numero_projet: "tous",
    nom: "tous",
    description: "tous",
    nature_objet: "tous",
    nature_objet_origine: "tous",
    nature_objet_confiance: "tous",
    phase: "tous",
    phase_statut: "tous",
    budget_previsionnel_ht: "tous",
    budget_base: "etat",
    date_debut_prevue: "tous",
    date_fin_prevue: "tous",
    date_debut_reelle: "tous",
    date_fin_reelle: "tous",
    porteur_siret: "tous",
    porteur_siren: "tous",
    porteur_rna: "tous",
    porteur_categorie_juridique: "tous",
    porteur_type_acteur: "tous",
    maitre_ouvrage_delegue_siret: "etat",
    collectivite_responsable_siren: "tous",
    implantation: "tous",
    besoins: "tous",
    origines: "tous",
    ouverture: "tous",
  },
  financements: {
    id: "tous",
    plan_financement_id: "tous",
    financeur: "tous",
    instructeur: "tous",
    programme: "tous",
    aide_id: "tous",
    payeur: "etat",
    beneficiaire_siret: "tous",
    beneficiaire_siren: "tous",
    beneficiaire_rna: "tous",
    beneficiaire_categorie_juridique: "tous",
    dispositif: "tous",
    dispositif_code: "tous",
    forme_aide: "tous",
    finalite: "tous",
    statut: "tous",
    statut_source: "tous",
    date_statut: "tous",
    motif_cloture: "etat",
    motif_cloture_confiance: "etat",
    etat_engagement: "etat",
    origine: "tous",
    montant_demande: "tous",
    montant_attribue: "tous",
    montant_paye: "tous",
    assiette_eligible_ht: "etat",
    taux_aide: "etat",
    date_depot: "tous",
    date_decision: "tous",
    annee_programmation: "tous",
    reference_dossier: "tous",
    numero_engagement_juridique: "tous",
    reference_decision: "etat",
    reference_autre: "etat",
    rang_priorite: "etat",
    ouverture: "tous",
  },
  provenances: {
    provenance: "tous",
    id_source: "tous",
    apport: "tous",
  },
  classifications: {
    nomenclature: "tous",
    code: "tous",
    valeur: "tous",
    origine: "tous",
    confiance: "tous",
    methode: "tous",
    ouverture: "tous",
  },
  localisations: {
    adresse: "tous",
    ban_id: "tous",
    rnb_id: "tous",
    uai: "tous",
    latitude: "tous",
    longitude: "tous",
    origine: "tous",
    ouverture: "tous",
  },
  participations: {
    programme: "tous",
    millesime: "tous",
    vague: "tous",
    code_programme: "tous",
    statut: "tous",
    origine: "tous",
    ouverture: "tous",
  },
  liens_projets_plans: {
    plan_transition_id: "tous",
    statut_lien: "tous",
    origine: "tous",
    ouverture: "tous",
  },
  liens_projets_fiches: {
    fiche_action_id: "tous",
    statut_lien: "tous",
    origine: "tous",
    ouverture: "tous",
  },
} as const satisfies Record<string, Record<string, Niveau>>;

export type TableDiffusee = keyof typeof PROFIL_DIFFUSION;

// List columns are served as [] rather than null.
const LISTES = new Set(["implantation", "besoins"]);

/** Column name of the read-model → field name of schema v1 (camelCase, `_ht` → `HT`). */
export const camel = (column: string): string =>
  column.replace(/_([a-z])/g, (_, c: string) => c.toUpperCase()).replace(/Ht$/, "HT");

/**
 * A read-model row → the fields of schema v1 the caller may read, as the profile lists them. The
 * `etat` columns go in an `instruction` block (Instruction module), present for State services
 * only: the key is absent, not null, for the others.
 */
export function serialiser<T>(table: TableDiffusee, row: ReadModelRow, acces: Acces): T {
  const champs: Record<string, unknown> = {};
  const instruction: Record<string, unknown> = {};
  const servis = new Set<string>();
  for (const [colonne, niveau] of Object.entries(PROFIL_DIFFUSION[table])) {
    if (niveau === "etat" && !acces.etat) continue;
    servis.add(camel(colonne));
    if (!(colonne in row)) continue;
    (niveau === "etat" ? instruction : champs)[camel(colonne)] = row[colonne] ?? (LISTES.has(colonne) ? [] : null);
  }
  // `origines` only names fields served to this caller: not a field reserved to the State for another
  // caller, nor one the v2 does not serve (the ETL keeps its origin in the base).
  if (champs.origines && typeof champs.origines === "object") {
    champs.origines = Object.fromEntries(Object.entries(champs.origines).filter(([cle]) => servis.has(cle)));
  }
  if (acces.etat && Object.values(PROFIL_DIFFUSION[table]).includes("etat")) champs.instruction = instruction;
  return champs as T;
}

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
