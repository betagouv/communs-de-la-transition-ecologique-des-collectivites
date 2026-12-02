-- API registre : nouveau schéma `registre`, avec quatre tables :
--   - api_clients : les clients de l'API. Chaque client est authentifié par une clé d'API dont
--     on ne stocke que le hash, jamais la clé en clair ;
--   - immatriculations : les numéros d'immatriculation des projets, rattachés au client qui les
--     a créés ;
--   - project_updates : les mises à jour proposées sur un projet immatriculé ;
--   - project_update_responses : les réponses des services numériques partenaires à ces
--     propositions.
--
-- Ré-exécutable : IF NOT EXISTS sur le schéma, les tables et les index.
CREATE SCHEMA IF NOT EXISTS "registre";--> statement-breakpoint

CREATE TABLE IF NOT EXISTS "registre"."api_clients" (
  "id" uuid PRIMARY KEY NOT NULL,
  "nom" text NOT NULL,
  "api_key_hash" text NOT NULL,
  "created_at" timestamp DEFAULT now() NOT NULL,
  "updated_at" timestamp DEFAULT now() NOT NULL,
  CONSTRAINT "api_clients_api_key_hash_unique" UNIQUE("api_key_hash")
);--> statement-breakpoint

-- Immatriculations : numéros uniques, rattachés au client de l'API qui les a créés.
-- La clé étrangère est déclarée dans le CREATE TABLE (et non par ALTER TABLE … ADD CONSTRAINT)
-- pour que la migration reste ré-exécutable.
CREATE TABLE IF NOT EXISTS "registre"."immatriculations" (
  "id" uuid PRIMARY KEY NOT NULL,
  "numero" text NOT NULL,
  "sub_id" text,
  "api_client_id" uuid NOT NULL,
  "created_at" timestamp DEFAULT now() NOT NULL,
  CONSTRAINT "immatriculations_numero_unique" UNIQUE("numero"),
  CONSTRAINT "immatriculations_api_client_id_api_clients_id_fk" FOREIGN KEY ("api_client_id") REFERENCES "registre"."api_clients"("id") ON DELETE no action ON UPDATE no action
);

CREATE UNIQUE INDEX IF NOT EXISTS "idx_immatriculations_numero_sub_id" ON "registre"."immatriculations" USING btree ("numero", "sub_id");--> statement-breakpoint

-- project updates : Des mises à jours de projets immatriculés
CREATE TABLE IF NOT EXISTS "registre"."project_updates" (
  "id" uuid PRIMARY KEY NOT NULL,
  "project_numero" text NOT NULL,
  "project_sub_id" text,
  "api_client_id" uuid NOT NULL,
  "field" text NOT NULL,
  "value" text NOT NULL,
  "created_at" timestamp DEFAULT now() NOT NULL,
  CONSTRAINT "project_updates_api_client_id_api_clients_id_fk" FOREIGN KEY ("api_client_id") REFERENCES "registre"."api_clients"("id") ON DELETE no action ON UPDATE no action,
  CONSTRAINT "project_updates_project_numero_immatriculations_numero_fk" FOREIGN KEY ("project_numero") REFERENCES "registre"."immatriculations"("numero") ON DELETE no action ON UPDATE no action
);

CREATE INDEX IF NOT EXISTS "idx_project_updates_numero_created_at" ON "registre"."project_updates" USING btree ("project_numero", "created_at");--> statement-breakpoint

-- project update responses : Les réponses des services numériques partenaires
-- aux propositions de mises à jour sur un projet donné
CREATE TABLE IF NOT EXISTS "registre"."project_update_responses" (
  "id" uuid PRIMARY KEY NOT NULL,
  "project_update_id" uuid NOT NULL,
  "project_sub_id" text,
  "api_client_id" uuid NOT NULL,
  "status" text NOT NULL, -- les valeurs possibles seront probablement uniquement "accepted" ou "rejected"
  "created_at" timestamp DEFAULT now() NOT NULL,
  CONSTRAINT "project_update_responses_api_client_id_api_clients_id_fk" FOREIGN KEY ("api_client_id") REFERENCES "registre"."api_clients"("id") ON DELETE no action ON UPDATE no action,
  CONSTRAINT "project_update_responses_project_update_id_fk" FOREIGN KEY ("project_update_id") REFERENCES "registre"."project_updates"("id") ON DELETE no action ON UPDATE no action
);


CREATE INDEX IF NOT EXISTS "idx_project_update_responses_update" ON "registre"."project_update_responses" USING btree ("project_update_id", "api_client_id");--> statement-breakpoint
