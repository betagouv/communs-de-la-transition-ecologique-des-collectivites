-- API registre : les colonnes `sub_id` deviennent `identifiant_externe`, pour reprendre le
-- vocabulaire de la couche silver (`silver.projets_operationnels.identifiant_externe`) :
--   - `registre.immatriculations.sub_id` devient `identifiant_externe`, et l'index unique qui la
--     couvre est renommé en conséquence, selon la convention `idx_<table>_<colonnes>` ;
--   - `registre.project_updates.project_sub_id` et
--     `registre.project_update_responses.project_sub_id` deviennent `project_identifiant_externe`.
--
-- Les immatriculations ne viennent plus seulement des clients de l'API : elles peuvent aussi être
-- créées à partir de la couche silver, sans client d'API. D'où :
--   - `registre.immatriculations.api_client_id` devient facultative ;
--   - nouvelle colonne obligatoire `registre.immatriculations.source`, qui indique d'où vient
--     l'immatriculation. Les lignes existantes, toutes créées par l'API, reçoivent le nom de leur
--     client d'API.
--
-- Ré-exécutable : chaque colonne n'est renommée que si son ancien nom existe encore, l'index est
-- renommé avec IF EXISTS, la colonne `source` est ajoutée avec IF NOT EXISTS, et DROP NOT NULL /
-- SET NOT NULL sont sans effet s'ils ont déjà été appliqués.
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'registre' AND table_name = 'immatriculations' AND column_name = 'sub_id'
  ) THEN
    ALTER TABLE "registre"."immatriculations" RENAME COLUMN "sub_id" TO "identifiant_externe";
  END IF;
END $$;--> statement-breakpoint

ALTER INDEX IF EXISTS "registre"."idx_immatriculations_numero_sub_id" RENAME TO "idx_immatriculations_numero_identifiant_externe";--> statement-breakpoint

DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'registre' AND table_name = 'project_updates' AND column_name = 'project_sub_id'
  ) THEN
    ALTER TABLE "registre"."project_updates" RENAME COLUMN "project_sub_id" TO "project_identifiant_externe";
  END IF;
END $$;--> statement-breakpoint

DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'registre' AND table_name = 'project_update_responses' AND column_name = 'project_sub_id'
  ) THEN
    ALTER TABLE "registre"."project_update_responses" RENAME COLUMN "project_sub_id" TO "project_identifiant_externe";
  END IF;
END $$;--> statement-breakpoint

ALTER TABLE "registre"."immatriculations" ALTER COLUMN "api_client_id" DROP NOT NULL;--> statement-breakpoint

ALTER TABLE "registre"."immatriculations" ADD COLUMN IF NOT EXISTS "source" text;--> statement-breakpoint

ALTER TABLE "registre"."immatriculations" ALTER COLUMN "source" SET NOT NULL;
