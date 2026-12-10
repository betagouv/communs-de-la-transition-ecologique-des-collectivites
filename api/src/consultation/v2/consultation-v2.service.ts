import { BadRequestException, Injectable, NotFoundException, ServiceUnavailableException } from "@nestjs/common";
import { services } from "@database/schema";
import { ConsultationV2Connection, isUnreachable } from "./consultation-v2.connection";
import {
  CONSOLIDATED_INTERNAL_SCOPE,
  CONSOLIDATED_RESTRICTED_SOURCES,
  forbiddenSourcesFor,
  seesInternalLines,
  visibleOuvertures,
} from "@/security/restricted-sources";
import { eq, sql, SQL } from "drizzle-orm";
import { EXPORT_PROFILES, ExportProfile } from "../consultation.service";
import {
  Acces,
  CATEGORIE_PERSONNE_PHYSIQUE,
  decodeCursorV2,
  encodeCursorV2,
  estPersonnePhysique,
  isUuid,
  ReadModelRow,
  toClassificationV2,
  toFinancementV2,
  toLienFicheV2,
  toLienPlanV2,
  toLocalisationV2,
  toParticipationV2,
  toProjetV2,
  toProvenanceV2,
} from "./consultation-v2-projection";
import { ProjetV2Dto, ProjetsV2Response, PublicationRefV2Dto, PublicationV2Response } from "./dto/projet-v2.dto";

export { EXPORT_PROFILES };
export type { ExportProfile };

/** A page straddled two publications of the read-model, twice in a row. */
export class ReadModelRepublishedException extends ServiceUnavailableException {
  constructor() {
    super("Read-model republié pendant la lecture, réessayer");
  }
}

export interface ProjetsV2Filters {
  departement?: string;
  region?: string;
  porteurSiren?: string;
  collectiviteResponsableSiren?: string;
  provenance?: string;
  financeur?: string;
  annee?: number;
  typeActeur?: string;
  natureObjet?: string;
}

export interface ProjetsV2Params extends ProjetsV2Filters {
  limit: number;
  cursor?: string;
}

const SCHEMA = "read_model";

/** PostgreSQL 42703 (undefined column) or 42P01 (undefined table), possibly wrapped by the driver. */
function isUndefinedRelation(error: unknown): boolean {
  for (let e: unknown = error, depth = 0; e && depth < 4; e = (e as { cause?: unknown }).cause, depth++) {
    const code = (e as { code?: string }).code;
    if (code === "42703" || code === "42P01") return true;
  }
  return false;
}

// The read-model is built by the ETL, not by our migrations: absent wherever it has not run.
const RELATIONS_REQUISES = [
  "projets_operationnels",
  "financements",
  "provenances",
  "classifications",
  "localisations",
  "participations",
  "liens_projets_plans",
  "liens_projets_fiches",
  "plans_transition",
  "fiches_action",
  "_publication",
].map((table) => `${SCHEMA}.${table}`);

const OBJET_PROJET = "Projet opérationnel";
const OBJET_FINANCEMENT = "Financement";
const OBJET_PLAN = "Plan de transition";
const OBJET_FICHE = "Fiche action";

// Bound arrays (each value as a parameter, never interpolated).
const textArray = (values: readonly string[]): SQL =>
  sql`ARRAY[${sql.join(
    values.map((v) => sql`${v}`),
    sql`, `,
  )}]::text[]`;

const uuidArray = (values: readonly string[]): SQL =>
  sql`ARRAY[${sql.join(
    values.map((v) => sql`${v}`),
    sql`, `,
  )}]::uuid[]`;

interface JsonRow {
  d: ReadModelRow;
}
interface ChildRow {
  pid: string;
  d: ReadModelRow;
}

const groupBy = (rows: ChildRow[]): Map<string, ReadModelRow[]> => {
  const grouped = new Map<string, ReadModelRow[]>();
  for (const { pid, d } of rows) {
    const rowsOf = grouped.get(pid) ?? [];
    rowsOf.push(d);
    grouped.set(pid, rowsOf);
  }
  return grouped;
};

/**
 * Serves the read-model the ETL publishes in the `read_model` schema, in the common schema v1:
 * each project with its resources nested. Access combines the line (`ouverture`, §7.1) and the
 * field (level P/E, §3), fail-closed: an unknown `ouverture`, `bloque` or null is served to nobody.
 */
@Injectable()
export class ConsultationV2Service {
  private readModelDisponible = false;

  constructor(private readonly connection: ConsultationV2Connection) {}

  // read-model reads: the ETL's database when configured, the API's otherwise
  private async query<T = Record<string, unknown>>(q: SQL): Promise<T[]> {
    try {
      const result = await this.connection.readModel.execute(q);
      return result.rows as T[];
    } catch (error) {
      // an unreachable or too slow read-model is a 503, with nothing of the connection in the message
      if (isUnreachable(error)) {
        console.error("Read-model unreachable:", (error as { code?: string }).code ?? "no code");
        throw new ServiceUnavailableException("Read-model injoignable ou trop lent, réessayer");
      }
      // the ETL republishes by schema swap: a table or column that disappeared is "unavailable", and is rechecked
      if (isUndefinedRelation(error)) {
        this.readModelDisponible = false;
        throw new ServiceUnavailableException("Read-model indisponible dans cet environnement");
      }
      throw error;
    }
  }

  /** One page of projects, ordered by id, with their nested resources. */
  async projets(params: ProjetsV2Params, serviceType: string): Promise<ProjetsV2Response> {
    await this.assertReadModelDisponible();
    return this.page(params, await this.accesFor(serviceType));
  }

  /** Same walk, for an export profile. */
  async projetsExport(profil: ExportProfile, params: ProjetsV2Params): Promise<ProjetsV2Response> {
    await this.assertReadModelDisponible();
    const acces =
      profil === "interne_etat"
        ? this.accesPourScopes([CONSOLIDATED_INTERNAL_SCOPE])
        : { ...this.accesPourScopes([]), ouvertures: ["ouvert"] };
    return this.page(params, acces);
  }

  /** Export file served to a caller: the internal one only to a holder of the internal scope. */
  async profilExport(serviceType: string): Promise<ExportProfile> {
    this.assertActive();
    return seesInternalLines(await this.serviceScopes(serviceType)) ? "interne_etat" : "opendata";
  }

  async projet(id: string, serviceType: string): Promise<ProjetV2Dto> {
    if (!isUuid(id)) throw new BadRequestException("id invalide (attendu : un UUID)");
    await this.assertReadModelDisponible();
    const acces = await this.accesFor(serviceType);
    const rows = await this.query<JsonRow>(sql`
      SELECT to_jsonb(p) AS d FROM read_model.projets_operationnels p
      WHERE p.id = ${id}::uuid AND ${this.projetVisible(acces)}`);
    if (rows.length === 0) throw new NotFoundException("Projet introuvable");
    return (
      await this.hydrate(
        rows.map((r) => r.d),
        acces,
      )
    )[0];
  }

  /** Last publication of the read-model. The row counts cover every line: State services only. */
  async publication(serviceType: string): Promise<PublicationV2Response> {
    await this.assertReadModelDisponible();
    const [row, scopes] = await Promise.all([this.lastPublication(), this.serviceScopes(serviceType)]);
    return {
      publieLe: new Date(row.publie_le as string).toISOString(),
      schemaCommun: row.schema_commun as string,
      empreinte: row.empreinte as string,
      comptes: seesInternalLines(scopes) ? (row.comptes as Record<string, number>) : null,
    };
  }

  private async lastPublication(): Promise<ReadModelRow> {
    const [row] = await this.query<JsonRow>(
      sql`SELECT to_jsonb(x) AS d FROM read_model._publication x ORDER BY x.publie_le DESC LIMIT 1`,
    );
    if (!row) throw new ServiceUnavailableException("Read-model sans publication dans cet environnement");
    return row.d;
  }

  private async publicationRef(): Promise<PublicationRefV2Dto> {
    const row = await this.lastPublication();
    return { publieLe: new Date(row.publie_le as string).toISOString(), empreinte: row.empreinte as string };
  }

  private async page(params: ProjetsV2Params, acces: Acces): Promise<ProjetsV2Response> {
    // The ETL swaps the read-model atomically, but a page is several queries: the publication is
    // read before and after it, and a page that straddles two publications is read again, once.
    for (let essai = 0; essai < 2; essai++) {
      const avant = await this.publicationRef();
      const page = await this.readPage(params, acces);
      const apres = await this.publicationRef();
      if (avant.publieLe === apres.publieLe && avant.empreinte === apres.empreinte) {
        return { ...page, publication: avant };
      }
    }
    throw new ReadModelRepublishedException();
  }

  private async readPage(params: ProjetsV2Params, acces: Acces): Promise<Omit<ProjetsV2Response, "publication">> {
    const { limit } = params;
    const after = params.cursor ? decodeCursorV2(params.cursor) : null;
    const filtres = await this.filterConditions(params, acces);
    const rows = await this.query<JsonRow>(sql`
      SELECT to_jsonb(p) AS d FROM read_model.projets_operationnels p
      WHERE ${this.projetVisible(acces)} AND ${filtres}
        ${after ? sql`AND p.id > ${after}::uuid` : sql``}
      ORDER BY p.id
      LIMIT ${limit + 1}`);
    const page = rows.slice(0, limit).map((r) => r.d);
    return {
      data: await this.hydrate(page, acces),
      limit,
      nextCursor: rows.length > limit ? encodeCursorV2(page[page.length - 1].id as string) : null,
    };
  }

  /** Nests the resources of a page of projects, one query per resource (never one per project). */
  private async hydrate(rows: ReadModelRow[], acces: Acces): Promise<ProjetV2Dto[]> {
    if (rows.length === 0) return [];
    const projetIds = rows.map((r) => r.id as string);
    const [financements, classifications, localisations, participations, liensPlans, liensFiches] = await Promise.all([
      this.children("financements", projetIds, acces, sql`x.date_decision NULLS LAST, x.id`, {
        sourceDe: OBJET_FINANCEMENT,
      }),
      this.children("classifications", projetIds, acces, sql`x.nomenclature, x.code`),
      this.children("localisations", projetIds, acces, sql`x.ban_id, x.adresse, x.latitude`),
      this.children("participations", projetIds, acces, sql`x.programme`),
      this.children("liens_projets_plans", projetIds, acces, sql`x.plan_transition_id`, {
        cible: { table: "plans_transition", colonne: "plan_transition_id", objetType: OBJET_PLAN },
      }),
      this.children("liens_projets_fiches", projetIds, acces, sql`x.fiche_action_id`, {
        cible: { table: "fiches_action", colonne: "fiche_action_id", objetType: OBJET_FICHE },
      }),
    ]);
    const financementIds = [...financements.values()].flat().map((f) => f.id as string);
    const provenances = await this.provenances(
      [
        [OBJET_PROJET, projetIds],
        [OBJET_FINANCEMENT, financementIds],
      ],
      acces,
    );

    return rows.map((row) => {
      const id = row.id as string;
      const projet = toProjetV2(row, acces);
      const physique = estPersonnePhysique(row.porteur_categorie_juridique);
      const provenancesOf = (objetId: string) => (provenances.get(objetId) ?? []).map(toProvenanceV2);
      projet.provenances = provenancesOf(id);
      projet.financements = (financements.get(id) ?? []).map((f) =>
        toFinancementV2(f, provenancesOf(f.id as string), acces),
      );
      projet.classifications = (classifications.get(id) ?? []).map(toClassificationV2);
      projet.localisations = (localisations.get(id) ?? []).map((l) => toLocalisationV2(l, physique));
      projet.participations = (participations.get(id) ?? []).map(toParticipationV2);
      projet.liensProjetsPlans = (liensPlans.get(id) ?? []).map(toLienPlanV2);
      projet.liensProjetsFiches = (liensFiches.get(id) ?? []).map(toLienFicheV2);
      return projet;
    });
  }

  // `table` and `order` are constants of this file, never request data. `sourceDe`: the rows are
  // dropped when their own trace is in a restricted source. `cible`: the rows are links, kept only
  // when the plan or fiche they point to is itself servable to the caller.
  private async children(
    table: string,
    projetIds: string[],
    acces: Acces,
    order: SQL,
    options: { sourceDe?: string; cible?: { table: string; colonne: string; objetType: string } } = {},
  ): Promise<Map<string, ReadModelRow[]>> {
    const { sourceDe, cible } = options;
    const cibleCondition = cible
      ? sql`AND EXISTS (
          SELECT 1 FROM ${sql.raw(`${SCHEMA}.${cible.table}`)} cible
          WHERE cible.id = ${sql.raw(`x.${cible.colonne}`)}
            AND cible.ouverture = ANY(${textArray(acces.ouvertures)})
            AND ${this.sourceAutorisee(sql`cible.id`, acces, cible.objetType)})`
      : sql``;
    const rows = await this.query<ChildRow>(sql`
      SELECT x.projet_operationnel_id AS pid, to_jsonb(x) AS d
      FROM ${sql.raw(`${SCHEMA}.${table}`)} x
      WHERE x.projet_operationnel_id = ANY(${uuidArray(projetIds)})
        AND x.ouverture = ANY(${textArray(acces.ouvertures)})
        ${sourceDe ? sql`AND ${this.sourceAutorisee(sql`x.id`, acces, sourceDe)}` : sql``}
        ${cibleCondition}
      ORDER BY ${order}`);
    return groupBy(rows);
  }

  // Provenances of objects of given types, on the primary key (objet_type, objet_id).
  private async provenances(parType: [string, string[]][], acces: Acces): Promise<Map<string, ReadModelRow[]>> {
    const lots = await Promise.all(
      parType
        .filter(([, ids]) => ids.length > 0)
        .map(([type, ids]) =>
          this.query<ChildRow>(sql`
            SELECT x.objet_id AS pid, to_jsonb(x) AS d
            FROM read_model.provenances x
            WHERE x.objet_type = ${type} AND x.objet_id = ANY(${uuidArray(ids)})
              AND x.ouverture = ANY(${textArray(acces.ouvertures)})
            ORDER BY x.provenance, x.id_source`),
        ),
    );
    return groupBy(lots.flat());
  }

  // Line access of a project: whitelisted `ouverture`, and no trace in a restricted source.
  private projetVisible(acces: Acces): SQL {
    return sql`p.ouverture = ANY(${textArray(acces.ouvertures)}) AND ${this.sourceAutorisee(sql`p.id`, acces, OBJET_PROJET)}`;
  }

  // An object is dropped as soon as one of its traces comes from a source restricted for the caller.
  private sourceAutorisee(objetId: SQL, acces: Acces, objetType: string): SQL {
    if (acces.interdites.length === 0) return sql`true`;
    return sql`NOT EXISTS (
      SELECT 1 FROM read_model.provenances interdite
      WHERE interdite.objet_type = ${objetType} AND interdite.objet_id = ${objetId} AND interdite.provenance = ANY(${textArray(acces.interdites)}))`;
  }

  private async filterConditions(filters: ProjetsV2Filters, acces: Acces): Promise<SQL> {
    const conditions: SQL[] = [];

    // Territory: by the places of the project, never by the seat of its porteur (§6).
    const prefixes = await this.implantationPrefixes(filters);
    if (prefixes) {
      conditions.push(sql`EXISTS (
        SELECT 1 FROM unnest(p.implantation) AS lieu(code), unnest(${textArray(prefixes)}) AS motif(prefixe)
        WHERE starts_with(lieu.code, motif.prefixe))`);
    }
    if (filters.porteurSiren) {
      // the SIREN of a sole trader is never served (§7.3), so it must not be searchable either
      conditions.push(
        sql`(CASE WHEN p.porteur_siren ~ '^[0-9]{9}$' THEN p.porteur_siren
            WHEN p.porteur_siret ~ '^[0-9]{14}$' THEN left(p.porteur_siret, 9) END) = ${filters.porteurSiren}
          AND coalesce(p.porteur_categorie_juridique, '') <> ${CATEGORIE_PERSONNE_PHYSIQUE}`,
      );
    }
    if (filters.collectiviteResponsableSiren) {
      conditions.push(sql`p.collectivite_responsable_siren = ${filters.collectiviteResponsableSiren}`);
    }
    if (filters.typeActeur) conditions.push(sql`p.porteur_type_acteur = ${filters.typeActeur}`);
    if (filters.natureObjet) conditions.push(sql`p.nature_objet = ${filters.natureObjet}`);
    if (filters.provenance) {
      conditions.push(sql`EXISTS (
        SELECT 1 FROM read_model.provenances t
        WHERE t.objet_id = p.id AND t.objet_type = ${OBJET_PROJET} AND t.provenance = ${filters.provenance}
          AND t.ouverture = ANY(${textArray(acces.ouvertures)}))`);
    }
    if (filters.financeur || filters.annee) {
      // one aid must satisfy both: "aids of this financeur in that year"
      const surLaMemeAide: SQL[] = [];
      if (filters.financeur) surLaMemeAide.push(sql`f.financeur = ${filters.financeur}`);
      if (filters.annee) {
        surLaMemeAide.push(
          sql`coalesce(extract(year FROM f.date_decision)::int, f.annee_programmation) = ${filters.annee}`,
        );
      }
      conditions.push(sql`EXISTS (
        SELECT 1 FROM read_model.financements f
        WHERE f.projet_operationnel_id = p.id
          AND f.ouverture = ANY(${textArray(acces.ouvertures)})
          AND ${this.sourceAutorisee(sql`f.id`, acces, OBJET_FINANCEMENT)}
          AND ${sql.join(surLaMemeAide, sql` AND `)})`);
    }
    return conditions.length > 0 ? sql.join(conditions, sql` AND `) : sql`true`;
  }

  // `implantation` holds `COM-<insee>`, `DEP-<code>` and `REG-<code>` entries: a territory is a set of prefixes.
  private async implantationPrefixes(filters: ProjetsV2Filters): Promise<string[] | null> {
    if (filters.departement && filters.region) {
      throw new BadRequestException("Préciser departement ou region, pas les deux");
    }
    if (filters.departement) return [`COM-${filters.departement}`, `DEP-${filters.departement}`];
    if (filters.region) {
      // the referential is the API's: resolved there, not in the read-model's database
      const { rows: departements } = await this.connection.api.execute<{ code: string }>(
        sql`SELECT code FROM api_referentiel.departements WHERE code_region = ${filters.region}`,
      );
      return [`REG-${filters.region}`, ...departements.flatMap(({ code }) => [`COM-${code}`, `DEP-${code}`])];
    }
    return null;
  }

  private async accesFor(serviceType: string): Promise<Acces> {
    return this.accesPourScopes(await this.serviceScopes(serviceType));
  }

  private accesPourScopes(scopes: readonly string[]): Acces {
    return {
      // whitelist, never an exclusion: `bloque` and any unknown value stay invisible to everyone
      ouvertures: visibleOuvertures(scopes),
      etat: seesInternalLines(scopes),
      interdites: forbiddenSourcesFor(scopes, CONSOLIDATED_RESTRICTED_SOURCES),
    };
  }

  // Data scopes of the caller, matched by name (services.name = serviceType of the API key
  // guard, as in the v1). No row, no scope: fail-closed.
  private async serviceScopes(serviceType: string): Promise<string[]> {
    const [row] = await this.connection.api
      .select({ dataScopes: services.dataScopes })
      .from(services)
      .where(eq(services.name, serviceType))
      .limit(1);
    return row?.dataScopes ?? [];
  }

  // 503 rather than a raw 500 where the ETL has not published the read-model (prod, staging, fresh databases).
  private assertActive(): void {
    if (!this.connection.enabled) {
      throw new ServiceUnavailableException(
        "Consultation v2 désactivée dans cet environnement (CONSULTATION_V2_ENABLED)",
      );
    }
  }

  private async assertReadModelDisponible(): Promise<void> {
    this.assertActive();
    if (this.readModelDisponible) return;
    const [{ present }] = await this.query<{ present: boolean }>(
      sql`SELECT bool_and(to_regclass(r) IS NOT NULL) AND EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_schema = 'read_model' AND table_name = 'projets_operationnels' AND column_name = 'porteur_siren'
      ) AS present FROM unnest(${textArray(RELATIONS_REQUISES)}) AS r`,
    );
    if (!present) {
      throw new ServiceUnavailableException("Read-model indisponible dans cet environnement");
    }
    this.readModelDisponible = true;
  }
}
