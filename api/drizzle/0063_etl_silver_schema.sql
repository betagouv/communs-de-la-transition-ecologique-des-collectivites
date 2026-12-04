-- ETL : Cette migration crée le schéma silver utilisé par l'etl, et les tables nécessaires pour pouvoir faire les immatriculations dans le registre.
-- On définit ces tables ici pour que le registre puisse s'en servir

CREATE SCHEMA IF NOT EXISTS "silver";--> statement-breakpoint

CREATE TABLE IF NOT EXISTS silver._runs (
    run_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    source text NOT NULL,
    status text NOT NULL CHECK (status = ANY (ARRAY['running'::text, 'loaded'::text, 'failed'::text])),
    started_at timestamp with time zone NOT NULL DEFAULT now(),
    finished_at timestamp with time zone,
    bronze_runs jsonb,
    transform text,
    counts jsonb,
    content_hash text,
    error text
);--> statement-breakpoint

CREATE TABLE IF NOT EXISTS silver.projets_operationnels (
    id uuid PRIMARY KEY,
    source text NOT NULL,
    identifiant_externe text NOT NULL,
    nom text,
    description text,
    budget_previsionnel bigint,
    date_debut date,
    date_fin date,
    phase text,
    phase_statut text,
    collectivite_responsable_siren text,
    porteur_operationnel_siret text,
    competences_m57 text[],
    leviers_sgpe text[],
    programmes_rattachement text[],
    plan_transition_ids text[],
    fiche_action_ids text[],
    territoire_communes text[],
    localisation_latitude double precision,
    localisation_longitude double precision,
    localisation_adresse text,
    localisation_ban_id text,
    classification_thematiques text[],
    classification_sites text[],
    classification_interventions text[],
    zonages text[],
    silver_run_id bigint NOT NULL REFERENCES silver._runs(run_id),
    CONSTRAINT projets_operationnels_source_identifiant_externe_key UNIQUE (source, identifiant_externe)
);--> statement-breakpoint
