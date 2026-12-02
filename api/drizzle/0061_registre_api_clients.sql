-- API registre : nouveau schéma `registre`, et sa table des clients de l'API. Chaque client est
-- authentifié par une clé d'API dont on ne stocke que le hash, jamais la clé en clair.
--
-- Ré-exécutable : IF NOT EXISTS sur le schéma et sur la table.
CREATE SCHEMA IF NOT EXISTS "registre";--> statement-breakpoint

CREATE TABLE IF NOT EXISTS "registre"."api_clients" (
  "id" uuid PRIMARY KEY NOT NULL,
  "nom" text NOT NULL,
  "api_key_hash" text NOT NULL,
  "created_at" timestamp NOT NULL,
  "updated_at" timestamp NOT NULL,
  CONSTRAINT "api_clients_api_key_hash_unique" UNIQUE("api_key_hash")
);
