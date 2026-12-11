import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";

// Field names are the common schema v1 ones (specification-v1.md), in camelCase. A value the
// sources do not give is null, never invented.
const str = (description?: string) => ApiPropertyOptional({ type: String, nullable: true, description });
const num = (description?: string) => ApiPropertyOptional({ type: Number, nullable: true, description });
const date = (description?: string) =>
  ApiPropertyOptional({ type: String, format: "date", nullable: true, description });
const strList = (description?: string) => ApiProperty({ type: [String], description });

const OUVERTURE =
  "`ouvert` (republiable), `public_sans_licence` (public, sans licence de réutilisation) ou `interne` (services de l'État habilités). Le read-model contient aussi des lignes `bloque` : elles ne sont jamais servies.";
const ORIGINE = "`Déclaré`, `Instruit`, `Publié` ou `Calculé`.";
// Fields reserved to State services (`etat` in PROFIL_DIFFUSION): absent from the answer otherwise.
const ETAT = "Réservé aux services de l'État (clé `interne_etat`), absent sinon.";
const etatStr = (description?: string) =>
  ApiPropertyOptional({ type: String, nullable: true, description: description ? `${description} ${ETAT}` : ETAT });
const etatNum = (description?: string) =>
  ApiPropertyOptional({ type: Number, nullable: true, description: description ? `${description} ${ETAT}` : ETAT });

export class ProvenanceV2Dto {
  @ApiProperty({ description: "Provenance de la donnée (ex. dgcl, fonds-vert, agences-eau)." })
  provenance!: string;
  @ApiProperty({ description: "Identifiant de l'objet dans cette provenance." })
  idSource!: string;
  @ApiProperty({ description: "Ce que la trace apporte : `Projet`, `Fiche action`, `Plan`, `Financement`, `Marché`." })
  apport!: string;
  @ApiProperty({ description: "`Inchangé`, `Fusionné` ou `Absorbé`." })
  rapprochement!: string;
  @date("Dernière collecte de cette trace.")
  dateCollecte!: string | null;
  @ApiProperty({ description: OUVERTURE })
  ouverture!: string;
}

export class FinancementV2Dto {
  @ApiProperty({ format: "uuid" })
  id!: string;
  @str()
  planFinancementId!: string | null;
  @str("Origine budgétaire de l'aide (ex. État (DGCL), Union européenne, Agence de l'eau Loire-Bretagne).")
  financeur!: string | null;
  @str("Service qui instruit l'aide quand il diffère du financeur.")
  instructeur!: string | null;
  @str("Programme ou dotation (ex. DETR, DSIL, Fonds vert, FEDER).")
  programme!: string | null;
  @str()
  aideId!: string | null;
  @etatStr("Organisme qui paie l'aide quand il diffère du financeur (ex. ASP pour la PAC).")
  payeur?: string | null;
  @str("SIRET du bénéficiaire. Jamais servi pour une personne physique.")
  beneficiaireSiret!: string | null;
  @str("RNA du bénéficiaire. Jamais servi pour une personne physique.")
  beneficiaireRna!: string | null;
  @str()
  beneficiaireCategorieJuridique!: string | null;
  @str()
  dispositif!: string | null;
  @str()
  dispositifCode!: string | null;
  @str()
  formeAide!: string | null;
  @str()
  finalite!: string | null;
  @str("`Envisagé`, `Déposé`, `En instruction`, `Obtenu`, `Refusé`, `Annulé`… (schéma §4.1).")
  statut!: string | null;
  @str("Libellé d'origine du statut.")
  statutSource!: string | null;
  @date("Date à laquelle le statut a été constaté.")
  dateStatut!: string | null;
  @etatStr("État de l'engagement Chorus.")
  etatEngagement?: string | null;
  @str(ORIGINE)
  origine!: string | null;
  @num("€")
  montantDemande!: number | null;
  @num("€. Vide tant que le statut n'est pas `Obtenu`.")
  montantAttribue!: number | null;
  @num("€")
  montantPaye!: number | null;
  @etatNum("€ HT. Module Instruction.")
  assietteEligibleHT?: number | null;
  @etatNum("Module Instruction.")
  tauxAide?: number | null;
  @date()
  dateDepot!: string | null;
  @date("Date de la décision (accord ou refus).")
  dateDecision!: string | null;
  @num("Exercice ou millésime quand la source ne donne que lui.")
  anneeProgrammation!: number | null;
  @str()
  referenceDossier!: string | null;
  @str()
  numeroEngagementJuridique!: string | null;
  @etatStr()
  referenceDecision?: string | null;
  @etatStr()
  referenceAutre?: string | null;
  @etatStr("Module Instruction.")
  motifCloture?: string | null;
  @etatNum("Module Instruction.")
  motifClotureConfiance?: number | null;
  @etatNum("Rang de priorité préfectorale. Module Instruction.")
  rangPriorite?: number | null;
  @ApiProperty({ description: OUVERTURE })
  ouverture!: string;
  @ApiProperty({ type: [ProvenanceV2Dto], description: "Traces de cette aide dans les sources." })
  provenances!: ProvenanceV2Dto[];
}

export class ClassificationV2Dto {
  @ApiProperty({ description: "`Thématique`, `Site`, `Intervention`, `Levier SGPE`, `Compétence M57`, `Zonage`…" })
  nomenclature!: string;
  @ApiProperty()
  code!: string;
  @str()
  valeur!: string | null;
  @str(ORIGINE)
  origine!: string | null;
  @num("De 0 à 1, quand l'origine est `Calculé`.")
  confiance!: number | null;
  @str()
  methode!: string | null;
  @ApiProperty({ description: OUVERTURE })
  ouverture!: string;
}

export class LocalisationV2Dto {
  @str("Jamais servie pour une personne physique.")
  adresse!: string | null;
  @str("Jamais servi pour une personne physique.")
  banId!: string | null;
  @num("Jamais servie pour une personne physique.")
  latitude!: number | null;
  @num("Jamais servie pour une personne physique.")
  longitude!: number | null;
  @str()
  communeInsee!: string | null;
  @str(ORIGINE)
  origine!: string | null;
  @ApiProperty({ description: OUVERTURE })
  ouverture!: string;
}

export class ParticipationV2Dto {
  @ApiProperty({ description: "Programme (CRTE, PVD, ACV, Villages d'Avenir…)." })
  programme!: string;
  @num()
  millesime!: number | null;
  @str()
  vague!: string | null;
  @str()
  codeProgramme!: string | null;
  @str("`Candidat`, `Retenu`, `Accompagné` ou `Sorti`.")
  statut!: string | null;
  @str(ORIGINE)
  origine!: string | null;
  @ApiProperty({ description: OUVERTURE })
  ouverture!: string;
}

export class LienProjetPlanV2Dto {
  @ApiProperty({ format: "uuid" })
  planTransitionId!: string;
  @str("`Proposé`, `Confirmé` ou `Infirmé`.")
  statutLien!: string | null;
  @str(ORIGINE)
  origine!: string | null;
  @date()
  dateLien!: string | null;
  @ApiProperty({ description: OUVERTURE })
  ouverture!: string;
}

export class LienProjetFicheV2Dto {
  @ApiProperty({ format: "uuid" })
  ficheActionId!: string;
  @str("`Proposé`, `Confirmé` ou `Infirmé`.")
  statutLien!: string | null;
  @str(ORIGINE)
  origine!: string | null;
  @date()
  dateLien!: string | null;
  @ApiProperty({ description: OUVERTURE })
  ouverture!: string;
}

export class ProjetV2Dto {
  @ApiProperty({ format: "uuid", description: "Identifiant du projet dans le read-model." })
  id!: string;
  @str("Numéro d'immatriculation (registre). Vide tant que le registre n'alimente pas le read-model.")
  numeroProjet!: string | null;
  @ApiProperty()
  nom!: string;
  @str()
  description!: string | null;
  @str(
    "`Projet`, `Diagnostic`, `Intention`, `Moyens`, `Dispositif`, `Médiation`, `Tâche`, `Indicateur`, `Indéterminé`, et `Agrégat` pour une ligne agrégée (PAC).",
  )
  natureObjet!: string | null;
  @str()
  natureObjetOrigine!: string | null;
  @num()
  natureObjetConfiance!: number | null;
  @str("`Idée`, `Étude` ou `Opération`.")
  phase!: string | null;
  @str("`En cours`, `En retard`, `En pause`, `Bloqué`, `Abandonné`, `Terminé`.")
  phaseStatut!: string | null;
  @num("€ HT")
  budgetPrevisionnelHT!: number | null;
  @etatStr("`Coût du projet`, `Dépenses éligibles` ou `Dépenses d'un dossier`.")
  budgetBase?: string | null;
  @date()
  dateDebutPrevue!: string | null;
  @date()
  dateFinPrevue!: string | null;
  @date()
  dateDebutReelle!: string | null;
  @date()
  dateFinReelle!: string | null;
  @str("SIRET du porteur. Jamais servi pour une personne physique.")
  porteurSiret!: string | null;
  @str(
    "SIREN du porteur, tel que l'ETL le publie (déduit du SIRET, ou donné par la source quand elle n'a que le SIREN). Jamais servi pour une personne physique.",
  )
  porteurSiren!: string | null;
  @str("Jamais servi pour une personne physique.")
  porteurRna!: string | null;
  @str("Catégorie juridique SIRENE. Vide tant que le référentiel des catégories n'est pas branché côté ETL.")
  porteurCategorieJuridique!: string | null;
  @str("Type d'acteur. Vide tant que le référentiel des catégories n'est pas branché côté ETL.")
  porteurTypeActeur!: string | null;
  @etatStr()
  maitreOuvrageDelegueSiret?: string | null;
  @str("Collectivité qui porte ou suit le projet.")
  collectiviteResponsableSiren!: string | null;
  @strList(
    "Lieux où le projet est situé, au niveau le plus fin connu, en codes préfixés `COM-` (commune), `DEP-` (département) ou `REG-` (région). Jamais le siège du porteur. Vide si le lieu est inconnu.",
  )
  implantation!: string[];
  @strList("Communes sur lesquelles le projet a un effet (codes INSEE).")
  territoireConcerne!: string[];
  @strList()
  identifiantsRnb!: string[];
  @strList()
  identifiantsUai!: string[];
  @strList()
  besoins!: string[];
  @ApiProperty({
    type: "object",
    additionalProperties: true,
    description:
      'Pour chaque champ dont la valeur a été calculée ou choisie entre plusieurs sources : `{ provenance, origine }` (`Déclaré`, `Instruit`, `Publié` ou `Calculé`). Un champ absent vient tel quel de la seule provenance de l\'objet. Exemple : `{ "phase": { "provenance": "mec", "origine": "Déclaré" } }`.',
  })
  origines!: Record<string, { provenance: string; origine: string }>;
  @ApiProperty({ description: OUVERTURE })
  ouverture!: string;
  @ApiProperty({ type: [FinancementV2Dto] })
  financements!: FinancementV2Dto[];
  @ApiProperty({ type: [ProvenanceV2Dto] })
  provenances!: ProvenanceV2Dto[];
  @ApiProperty({ type: [ClassificationV2Dto] })
  classifications!: ClassificationV2Dto[];
  @ApiProperty({ type: [LocalisationV2Dto] })
  localisations!: LocalisationV2Dto[];
  @ApiProperty({ type: [ParticipationV2Dto] })
  participations!: ParticipationV2Dto[];
  @ApiProperty({ type: [LienProjetPlanV2Dto] })
  liensProjetsPlans!: LienProjetPlanV2Dto[];
  @ApiProperty({ type: [LienProjetFicheV2Dto] })
  liensProjetsFiches!: LienProjetFicheV2Dto[];
}

export class PublicationRefV2Dto {
  @ApiProperty({ format: "date-time", description: "Date de publication du read-model servi." })
  publieLe!: string;
  @ApiProperty({ description: "Empreinte du read-model (même silver en entrée, même empreinte)." })
  empreinte!: string;
}

export class ProjetsV2Response {
  @ApiProperty({ type: [ProjetV2Dto] })
  data!: ProjetV2Dto[];
  @ApiProperty()
  limit!: number;
  @ApiProperty({ type: String, nullable: true, description: "À repasser en `cursor` ; null à la dernière page." })
  nextCursor!: string | null;
  @ApiProperty({
    type: PublicationRefV2Dto,
    description:
      "Publication lue par cette page. Si elle change d'une page à l'autre, le read-model a été republié pendant le parcours : le reprendre du début.",
  })
  publication!: PublicationRefV2Dto;
}

export class PublicationV2Response {
  @ApiProperty({ format: "date-time", description: "Date de la dernière publication du read-model par l'ETL." })
  publieLe!: string;
  @ApiProperty({ description: "Version du schéma commun du read-model." })
  schemaCommun!: string;
  @ApiProperty()
  empreinte!: string;
  @ApiProperty({
    type: Object,
    nullable: true,
    description:
      "Nombre de lignes par table, toutes ouvertures confondues : réservé aux services de l'État (clé `interne_etat`), null sinon.",
  })
  comptes!: Record<string, number> | null;
}
