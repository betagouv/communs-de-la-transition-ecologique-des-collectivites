-- API registre : quand plusieurs numéros d'immatriculation désignent en fait le même projet, ils
-- sont fusionnés. Le numéro absorbé n'est pas supprimé (il a pu être communiqué aux partenaires) :
-- remplace_par indique le numéro qui le remplace. Null tant que le numéro n'a pas été fusionné.
--
-- remplace_par référence registre.immatriculations(numero), pour qu'un numéro ne puisse être
-- remplacé que par un numéro existant. L'index sert à retrouver les numéros remplacés par un
-- numéro donné, par exemple pour les rattacher au nouveau numéro lors d'une fusion suivante.
--
-- Le `when` de cette migration dans le journal est postérieur aux migrations 0066 de main et 0067
-- de la branche liens-projets-plans : à renuméroter après rebase.
--
-- Ré-exécutable : IF NOT EXISTS sur la colonne et l'index, contrainte ajoutée seulement si absente.
ALTER TABLE "registre"."immatriculations" ADD COLUMN IF NOT EXISTS "remplace_par" text;--> statement-breakpoint

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'immatriculations_remplace_par_fk'
  ) THEN
    ALTER TABLE "registre"."immatriculations"
      ADD CONSTRAINT "immatriculations_remplace_par_fk" FOREIGN KEY ("remplace_par")
      REFERENCES "registre"."immatriculations"("numero") ON DELETE no action ON UPDATE no action;
  END IF;
END $$;--> statement-breakpoint

CREATE INDEX IF NOT EXISTS "idx_immatriculations_remplace_par" ON "registre"."immatriculations" USING btree ("remplace_par");
