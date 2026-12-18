import { foreignKey, index, pgSchema, text, timestamp, unique, uniqueIndex, uuid } from "drizzle-orm/pg-core";
import { uuidv7 } from "uuidv7";

// ============================================================
// Schema: registre — Immatriculation des projets opérationnels (migrations 0061, 0062 et 0064)
// ============================================================

export const registreSchema = pgSchema("registre");

export const registreApiClients = registreSchema.table("api_clients", {
  id: uuid("id")
    .primaryKey()
    .$defaultFn(() => uuidv7()),
  nom: text("nom").notNull(),
  apiKeyHash: text("api_key_hash").notNull().unique(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const registreImmatriculations = registreSchema.table(
  "immatriculations",
  {
    id: uuid("id")
      .primaryKey()
      .$defaultFn(() => uuidv7()),
    numero: text("numero").notNull().unique(),
    identifiantExterne: text("identifiant_externe"),
    // Null when the immatriculation was not created through the API (e.g. from the silver layer).
    apiClientId: uuid("api_client_id").references(() => registreApiClients.id),
    // Where the immatriculation comes from: the name of the API client for the API.
    source: text("source").notNull(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [uniqueIndex("idx_immatriculations_numero_identifiant_externe").on(t.numero, t.identifiantExterne)],
);

export const registreProjectUpdates = registreSchema.table(
  "project_updates",
  {
    id: uuid("id")
      .primaryKey()
      .$defaultFn(() => uuidv7()),
    projectNumero: text("project_numero")
      .notNull()
      .references(() => registreImmatriculations.numero),
    projectIdentifiantExterne: text("project_identifiant_externe"),
    apiClientId: uuid("api_client_id")
      .notNull()
      .references(() => registreApiClients.id),
    field: text("field").notNull(),
    value: text("value").notNull(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [index("idx_project_updates_numero_created_at").on(t.projectNumero, t.createdAt)],
);

export const registreProjectUpdateResponses = registreSchema.table(
  "project_update_responses",
  {
    id: uuid("id")
      .primaryKey()
      .$defaultFn(() => uuidv7()),
    projectUpdateId: uuid("project_update_id").notNull(),
    projectIdentifiantExterne: text("project_identifiant_externe"),
    apiClientId: uuid("api_client_id")
      .notNull()
      .references(() => registreApiClients.id),
    // Probably only "accepted" or "rejected".
    status: text("status").notNull(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [
    // Named explicitly: Drizzle's default name would exceed Postgres's 63-character limit.
    foreignKey({
      name: "project_update_responses_project_update_id_fk",
      columns: [t.projectUpdateId],
      foreignColumns: [registreProjectUpdates.id],
    }),
    index("idx_project_update_responses_update").on(t.projectUpdateId, t.apiClientId),
  ],
);

// Link between an immatriculation and the silver projets opérationnels it matches. A silver projet
// (identified by its source and identifiant externe) belongs to a single immatriculation; an
// immatriculation can match several silver projets.
export const registreImmatriculationToSilverProjetsOperationnels = registreSchema.table(
  "immatriculation_to_silver_projets_operationnels",
  {
    immatriculationNumero: text("immatriculation_numero").notNull(),
    silverProjetsOperationnelsIdentifiantExterne: text("silver_projets_operationnels_identifiant_externe").notNull(),
    silverProjetsOperationnelsSource: text("silver_projets_operationnels_source").notNull(),
  },
  (t) => [
    // Named explicitly: Drizzle's default names would exceed Postgres's 63-character limit.
    foreignKey({
      name: "immatriculation_to_silver_projets_operationnels_numero_fk",
      columns: [t.immatriculationNumero],
      foreignColumns: [registreImmatriculations.numero],
    }),
    index("idx_immatriculation_to_silver_immatriculation_numero").on(t.immatriculationNumero),
    // Source first so that queries filtered on the source alone can use this index.
    uniqueIndex("idx_immatriculation_to_silver_source_identifiant_externe").on(
      t.silverProjetsOperationnelsSource,
      t.silverProjetsOperationnelsIdentifiantExterne,
    ),
  ],
);

// Link between a projet and a plan (e.g. a MEC projet and a TeT plan), each identified by its
// source and identifiant externe. There is a single row per projet-plan couple (migration 0067).
export const registreLiensProjetsPlans = registreSchema.table(
  "liens_projets_plans",
  {
    projetSource: text("projet_source").notNull(),
    projetIdentifiantExterne: text("projet_identifiant_externe").notNull(),
    planSource: text("plan_source").notNull(),
    planIdentifiantExterne: text("plan_identifiant_externe").notNull(),
    // Proposé, Confirmé, Infirmé or Supprimé.
    statut: text("statut").notNull(),
    recuLe: timestamp("recu_le", { withTimezone: true }).notNull(),
    modifieLe: timestamp("modifie_le", { withTimezone: true }).notNull(),
    // Soft delete: the row is kept.
    supprimeLe: timestamp("supprime_le", { withTimezone: true }),
  },
  (t) => [
    // Named explicitly: Postgres's default name would exceed its 63-character limit.
    unique("liens_projets_plans_projet_plan_unique").on(
      t.projetSource,
      t.projetIdentifiantExterne,
      t.planSource,
      t.planIdentifiantExterne,
    ),
  ],
);
