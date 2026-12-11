// Test fixture: the read-model tables as the ETL publishes them, aligned on the published schema v1
// specification (decision of 11/12/2026: `origines`, one trace per (object, source, idSource), SIREN of
// the beneficiary, `rnb_id` and `uai` on the points, no `commune_insee` nor `date_lien`, `plan_financement`
// as text, `relations_projets.type` and `numero_projet`).
// DDL mirrors `sql/read_model_v1.sql` of api-projets-collectivites-etl
// (column names, except plans_transition and fiches_action, reduced to the columns the API
// reads; the types are those the build query gives them), and `read_model._publication` mirrors
// `publier()` in `src/etl/readmodel.py`. Rows are fictitious.
//
// The read-model is built by the ETL, not by our migrations: absent wherever it has not run.
import { sql } from "drizzle-orm";

export const READ_MODEL_DDL = [
  sql`CREATE SCHEMA read_model`,
  sql`CREATE TABLE read_model.projets_operationnels (
        id uuid PRIMARY KEY,
        numero_projet text,
        nom text,
        description text,
        nature_objet text,
        nature_objet_origine text,
        nature_objet_confiance numeric,
        phase text,
        phase_statut text,
        budget_previsionnel_ht bigint,
        budget_base text,
        date_debut_prevue date,
        date_fin_prevue date,
        date_debut_reelle date,
        date_fin_reelle date,
        porteur_siret text,
        porteur_siren text,
        porteur_rna text,
        porteur_categorie_juridique text,
        porteur_type_acteur text,
        porteur_protection text,
        maitre_ouvrage_delegue_siret text,
        collectivite_responsable_siren text,
        implantation text[],
        territoire_concerne text[],
        besoins text[],
        origines jsonb NOT NULL DEFAULT '{}'::jsonb,
        ouverture text,
        _source text
      )`,
  sql`CREATE TABLE read_model.localisations (
        projet_operationnel_id uuid,
        adresse text,
        ban_id text,
        rnb_id text,
        uai text,
        latitude double precision,
        longitude double precision,
        origine text,
        ouverture text
      )`,
  sql`CREATE TABLE read_model.classifications (
        projet_operationnel_id uuid,
        fiche_action_id uuid,
        nomenclature text,
        code text,
        valeur text,
        origine text,
        confiance numeric,
        methode text,
        ouverture text
      )`,
  sql`CREATE TABLE read_model.participations (
        projet_operationnel_id uuid,
        programme text,
        millesime integer,
        vague text,
        code_programme text,
        statut text,
        origine text,
        ouverture text
      )`,
  sql`CREATE TABLE read_model.financements (
        id uuid PRIMARY KEY,
        projet_operationnel_id uuid,
        plan_financement text,
        financeur text,
        instructeur text,
        programme text,
        aide_id text,
        payeur text,
        beneficiaire_siret text,
        beneficiaire_siren text,
        beneficiaire_rna text,
        beneficiaire_categorie_juridique text,
        dispositif text,
        dispositif_code text,
        forme_aide text,
        finalite text,
        statut text,
        statut_source text,
        date_statut date,
        motif_cloture text,
        motif_cloture_confiance numeric,
        etat_engagement text,
        origine text,
        montant_demande bigint,
        montant_attribue bigint,
        montant_paye bigint,
        assiette_eligible_ht bigint,
        taux_aide numeric,
        date_depot date,
        date_decision date,
        annee_programmation integer,
        reference_dossier text,
        numero_engagement_juridique text,
        reference_decision text,
        reference_autre text,
        rang_priorite integer,
        ouverture text,
        _source text
      )`,
  sql`CREATE TABLE read_model.liens_projets_plans (
        projet_operationnel_id uuid,
        plan_transition_id uuid,
        statut_lien text,
        origine text,
        ouverture text
      )`,
  sql`CREATE TABLE read_model.liens_projets_fiches (
        projet_operationnel_id uuid,
        fiche_action_id uuid,
        statut_lien text,
        origine text,
        ouverture text
      )`,
  sql`CREATE TABLE read_model.relations_projets (
        projet_operationnel_id uuid,
        type text,
        projet_cible_id uuid,
        numero_projet text,
        statut_lien text,
        origine text,
        ouverture text
      )`,
  sql`CREATE TABLE read_model.provenances (
        objet_type text,
        objet_id uuid,
        provenance text,
        id_source text,
        apport text,
        rapprochement text,
        date_collecte date,
        ouverture text,
        PRIMARY KEY (objet_type, objet_id, provenance, id_source)
      )`,
  // the indexes of the ETL (sql/read_model_v1.sql): without them a large page is not realistic
  sql`CREATE INDEX idx_provenances_objet_id ON read_model.provenances (objet_id)`,
  sql`CREATE INDEX idx_financements_projet_operationnel_id ON read_model.financements (projet_operationnel_id)`,
  // targets of the links: only the columns the API reads (id, ouverture), the ETL tables have more
  sql`CREATE TABLE read_model.plans_transition (id uuid PRIMARY KEY, nom text, ouverture text, _source text)`,
  sql`CREATE TABLE read_model.fiches_action (id uuid PRIMARY KEY, nom text, ouverture text, _source text)`,
  sql`CREATE TABLE read_model._publication (
        publie_le timestamptz,
        schema_commun text,
        empreinte text,
        comptes jsonb,
        changements jsonb,
        silver_runs jsonb
      )`,
];
