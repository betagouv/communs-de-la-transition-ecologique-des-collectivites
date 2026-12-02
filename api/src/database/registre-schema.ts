import { pgSchema, text, timestamp, uuid } from "drizzle-orm/pg-core";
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
  createdAt: timestamp("created_at").notNull(),
  updatedAt: timestamp("updated_at").notNull(),
});

export const registreImmatriculations = registreSchema.table("immatriculations", {
  id: uuid("id")
    .primaryKey()
    .$defaultFn(() => uuidv7()),
  numero: text("numero").notNull().unique(),
  subId: text("sub_id"),
  apiClientId: uuid("api_client_id")
    .notNull()
    .references(() => registreApiClients.id),
  createdAt: timestamp("created_at").notNull(),
});
