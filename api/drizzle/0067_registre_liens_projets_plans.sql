-- API registre : liens entre un projet et un plan (par exemple un projet MEC et un plan TeT),
-- avec leur statut (Proposé, Confirmé, Infirmé, Supprimé). Un lien est identifié par la source et
-- l'identifiant externe du projet et du plan : il n'existe qu'une ligne par couple projet-plan.
-- La suppression est logique (supprime_le), la ligne est conservée.
--
-- La contrainte d'unicité est nommée explicitement : le nom généré par PostgreSQL dépasserait la
-- limite de 63 caractères et serait tronqué.
--
-- Ré-exécutable : IF NOT EXISTS sur la table.
CREATE TABLE IF NOT EXISTS "registre"."liens_projets_plans" (
  "projet_source" text NOT NULL,
  "projet_identifiant_externe" text NOT NULL,
  "plan_source" text NOT NULL,
  "plan_identifiant_externe" text NOT NULL,
  "statut" text NOT NULL,
  "recu_le" timestamp with time zone NOT NULL,
  "modifie_le" timestamp with time zone NOT NULL,
  "supprime_le" timestamp with time zone,
  CONSTRAINT "liens_projets_plans_projet_plan_unique" UNIQUE ("projet_source", "projet_identifiant_externe", "plan_source", "plan_identifiant_externe")
);
