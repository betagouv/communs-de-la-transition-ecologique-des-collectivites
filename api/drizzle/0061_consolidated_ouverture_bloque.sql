-- Niveau d'ouverture `bloque` dans la base consolidée : des lignes gardées en base mais servies à
-- personne (ni aux clés interne_etat, ni dans les exports), par exemple des données dont le droit
-- de rediffusion n'est pas établi. L'API filtre désormais `ouverture` en liste blanche
-- (restricted-sources.ts, visibleOuvertures) : `bloque` n'y figure pas.
--
-- La table et sa contrainte viennent de l'ETL de la base consolidée, pas de nos migrations : on ne
-- touche à la contrainte que si la table existe (bases de CI et de test sans base consolidée).
-- Ré-exécutable.
-- Verrou court : la nouvelle contrainte est posée NOT VALID, sans parcourir la table sous verrou
-- exclusif ; c'est sûr car elle englobe l'ancienne, déjà validée sur toutes les lignes. Les écritures
-- suivantes sont vérifiées. lock_timeout : si une lecture longue tient la table, la migration échoue
-- vite au lieu de faire attendre les lectures derrière elle ; il suffit de relancer le déploiement.
SET LOCAL lock_timeout = '3s';
--> statement-breakpoint
DO $$
BEGIN
  IF to_regclass('data_projets_consolides.projets') IS NOT NULL THEN
    ALTER TABLE "data_projets_consolides"."projets" DROP CONSTRAINT IF EXISTS "projets_ouverture_valide_ok";
    ALTER TABLE "data_projets_consolides"."projets" ADD CONSTRAINT "projets_ouverture_valide_ok"
      CHECK ("ouverture" = ANY (ARRAY['ouvert', 'public_sans_licence', 'interne', 'bloque']::text[])) NOT VALID;
  END IF;
END $$;
