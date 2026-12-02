import { foreignKey, index, pgSchema, text, timestamp, uniqueIndex, uuid } from "drizzle-orm/pg-core";
import { uuidv7 } from "uuidv7";

// ============================================================
// Schema: registre — Immatriculation des projets opérationnels (migration 0061)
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
    subId: text("sub_id"),
    apiClientId: uuid("api_client_id")
      .notNull()
      .references(() => registreApiClients.id),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [uniqueIndex("idx_immatriculations_numero_sub_id").on(t.numero, t.subId)],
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
    projectSubId: text("project_sub_id"),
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
    projectSubId: text("project_sub_id"),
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
