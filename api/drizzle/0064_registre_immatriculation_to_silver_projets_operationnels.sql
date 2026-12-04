-- API registre : table de correspondance entre les numéros d'immatriculation et les projets
-- opérationnels de la couche silver. Un projet silver n'est rattaché qu'à une seule
-- immatriculation (unicité du couple identifiant externe et source) ; une immatriculation peut
-- correspondre à plusieurs projets silver.
--
-- Les noms d'index sont abrégés : le nom complet dépasserait la limite de 63 caractères de
-- PostgreSQL, qui le tronquerait.
--
-- Ré-exécutable : IF NOT EXISTS sur la table et les index.
CREATE TABLE IF NOT EXISTS "registre"."immatriculation_to_silver_projets_operationnels" (
  "immatriculation_numero" text NOT NULL,
  "silver_projets_operationnels_identifiant_externe" text NOT NULL,
  "silver_projets_operationnels_source" text NOT NULL,
  CONSTRAINT "immatriculation_to_silver_projets_operationnels_numero_fk" FOREIGN KEY ("immatriculation_numero") REFERENCES "registre"."immatriculations"("numero") ON DELETE no action ON UPDATE no action
);--> statement-breakpoint

CREATE INDEX IF NOT EXISTS "idx_immatriculation_to_silver_immatriculation_numero" ON "registre"."immatriculation_to_silver_projets_operationnels" USING btree ("immatriculation_numero");--> statement-breakpoint


-- Index unique : un projet silver, identifié par sa source et son identifiant externe, n'est
-- rattaché qu'à une seule immatriculation.
CREATE UNIQUE INDEX IF NOT EXISTS "idx_immatriculation_to_silver_identifiant_externe_source" ON "registre"."immatriculation_to_silver_projets_operationnels" USING btree ("silver_projets_operationnels_identifiant_externe", "silver_projets_operationnels_source");
