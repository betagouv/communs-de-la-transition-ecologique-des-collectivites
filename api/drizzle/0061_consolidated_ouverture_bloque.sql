-- Niveau d'ouverture `bloque` dans la base consolidée : des lignes gardées en base mais servies à
-- personne (ni aux clés interne_etat, ni dans les exports), par exemple des données dont le droit
-- de rediffusion n'est pas établi. L'API filtre désormais `ouverture` en liste blanche
-- (restricted-sources.ts, visibleOuvertures) : `bloque` n'y figure pas.
--
-- La table et sa contrainte viennent de l'ETL de la base consolidée, pas de nos migrations : on ne
-- touche à la contrainte que si la table existe (bases de CI et de test sans base consolidée).
-- Ré-exécutable. lock_timeout : si une lecture longue tient la table, la migration échoue au lieu
-- de bloquer les lectures suivantes derrière elle ; il suffit de relancer le déploiement.
-- La validation parcourt la table (≈ 1,2 M de lignes en prod, quelques secondes).
SET LOCAL lock_timeout = '10s';
--> statement-breakpoint
DO $$
BEGIN
  IF to_regclass('data_projets_consolides.projets') IS NOT NULL THEN
    ALTER TABLE "data_projets_consolides"."projets" DROP CONSTRAINT IF EXISTS "projets_ouverture_valide_ok";
    ALTER TABLE "data_projets_consolides"."projets" ADD CONSTRAINT "projets_ouverture_valide_ok"
      CHECK ("ouverture" = ANY (ARRAY['ouvert', 'public_sans_licence', 'interne', 'bloque']::text[]));
  END IF;
END $$;
