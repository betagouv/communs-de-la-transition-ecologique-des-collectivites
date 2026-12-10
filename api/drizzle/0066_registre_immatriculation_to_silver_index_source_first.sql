-- API registre : l'index unique de la table de correspondance entre immatriculations et projets
-- silver place désormais la source en première colonne. Des requêtes filtrées sur
-- silver_projets_operationnels_source vont être ajoutées : avec la source en tête, elles peuvent
-- utiliser cet index. L'unicité du couple (source, identifiant externe) est inchangée.
--
-- Le nouvel index est créé avant la suppression de l'ancien, pour que l'unicité soit garantie à
-- tout moment.
--
-- Ré-exécutable : IF NOT EXISTS à la création, IF EXISTS à la suppression.
CREATE UNIQUE INDEX IF NOT EXISTS "idx_immatriculation_to_silver_source_identifiant_externe" ON "registre"."immatriculation_to_silver_projets_operationnels" USING btree ("silver_projets_operationnels_source", "silver_projets_operationnels_identifiant_externe");--> statement-breakpoint

DROP INDEX IF EXISTS "registre"."idx_immatriculation_to_silver_identifiant_externe_source";
