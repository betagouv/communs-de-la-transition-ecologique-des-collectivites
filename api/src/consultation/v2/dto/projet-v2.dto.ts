import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";

// Field names are the common schema v1 ones (specification.md, schema commun v1), in camelCase. A value the
// sources do not give is null, never invented.
const str = (description?: string) => ApiPropertyOptional({ type: String, nullable: true, description });
const num = (description?: string) => ApiPropertyOptional({ type: Number, nullable: true, description });
const date = (description?: string) =>
  ApiPropertyOptional({ type: String, format: "date", nullable: true, description });
// Fields the specification makes mandatory: the read-model guarantees them (contract of the ETL).
const strRequis = (description?: string) => ApiProperty({ type: String, description });
const dateRequise = (description?: string) => ApiProperty({ type: String, format: "date", description });
const strList = (description?: string) => ApiProperty({ type: [String], description });

const OUVERTURE =
  "`ouvert` (republiable), `public_sans_licence` (public, sans licence de réutilisation) ou `interne` (services de l'État habilités). Le read-model contient aussi des lignes `bloque` : elles ne sont jamais servies.";
const ORIGINE = "`Déclaré`, `Instruit`, `Publié` ou `Calculé`.";
// Fields reserved to State services (`etat` in PROFIL_DIFFUSION) are served in an `instruction` block,
// absent from the answer otherwise.
const INSTRUCTION = "Module Instruction. Réservé aux services de l'État (clé `interne_etat`), absent sinon.";

export class ProvenanceV2Dto {
  @ApiProperty({ description: "Provenance de la donnée (ex. dgcl, fonds-vert, agences-eau)." })
  provenance!: string;
  @ApiProperty({ description: "Identifiant de l'objet dans cette provenance." })
  idSource!: string;
  @ApiProperty({
    description:
      "Ce que la trace apporte : `Projet`, `Fiche action`, `Plan`, `Financement`, `Marché`. Un projet dont toutes les traces apportent un `Financement` est déduit de ses financements.",
  })
  apport!: string;
}

export class InstructionFinancementV2Dto {
  @str("Organisme qui paie l'aide, quand il diffère de l'instructeur (§4.6 ; ex. ASP pour la PAC).")
  payeur?: string | null;
  @str("État de l'engagement Chorus.")
  etatEngagement?: string | null;
  @str()
  referenceDecision?: string | null;
  @str()
  referenceAutre?: string | null;
  @str()
  motifCloture?: string | null;
  @num()
  motifClotureConfiance?: number | null;
  @num("€ HT")
  assietteEligibleHT?: number | null;
  @num()
  tauxAide?: number | null;
  @num("Rang de priorité préfectorale.")
  rangPriorite?: number | null;
}

export class FinancementV2Dto {
  @ApiProperty({ format: "uuid" })
  id!: string;
  @str("Origine budgétaire de l'aide (ex. État (DGCL), Union européenne, Agence de l'eau Loire-Bretagne).")
  financeur!: string | null;
  @str("Service qui instruit l'aide quand il diffère du financeur.")
  instructeur!: string | null;
  @str("Programme ou dotation (ex. DETR, DSIL, Fonds vert, FEDER).")
  programme!: string | null;
  @str()
  aideId!: string | null;
  @str(
    "SIRET du bénéficiaire. Jamais servi quand le bénéficiaire est une personne physique ou de nature inconnue (§5.4).",
  )
  beneficiaireSiret!: string | null;
  @str(
    "SIREN du bénéficiaire, clé de rattachement d'un financement sans projet. Jamais servi quand le bénéficiaire est une personne physique ou de nature inconnue (§5.4).",
  )
  beneficiaireSiren!: string | null;
  @str()
  dispositif!: string | null;
  @str(
    "Code que la source donne au dispositif (par exemple la ligne de programme d'une agence de l'eau comme `112` ou `2.31`, un code d'intervention de la PAC comme `VI.15`, le code CCI d'un programme Kohesio comme `2014FR16M2OP`, le code d'un dispositif de l'ADEME). Donnée de la source, non calculée.",
  )
  dispositifCode!: string | null;
  @str()
  formeAide!: string | null;
  @str()
  finalite!: string | null;
  @strRequis(
    "Statut de la décision (§3.3) : `Envisagé`, `Déposé`, `En instruction`, `Obtenu`, `Refusé`, `Abandonné` ou `Annulé`.",
  )
  statut!: string;
  @str("Libellé d'origine du statut.")
  statutSource!: string | null;
  @dateRequise("Date à laquelle le statut a été constaté.")
  dateStatut!: string;
  @strRequis("`Déclaré`, `Instruit` ou `Publié` (jamais `Calculé` pour un financement).")
  origine!: string;
  @num("€")
  montantDemande!: number | null;
  @num(
    "€. Décision favorable : vide tant que la ligne n'est pas `Obtenu`, reste rempli si elle passe ensuite à `Annulé`.",
  )
  montantAttribue!: number | null;
  @num("€")
  montantPaye!: number | null;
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
  @ApiProperty({ description: OUVERTURE })
  ouverture!: string;
  @ApiPropertyOptional({ type: InstructionFinancementV2Dto, description: INSTRUCTION })
  instruction?: InstructionFinancementV2Dto;
  @ApiProperty({ type: [ProvenanceV2Dto], description: "Traces de cette aide dans les sources." })
  provenances!: ProvenanceV2Dto[];
}

export class LabelV2Dto {
  @ApiProperty({ description: "`Thématique`, `Site`, `Intervention`, `Levier SGPE`, `Compétence M57`…" })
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
  @str("Jamais servie pour une personne physique ni pour un porteur de nature inconnue.")
  adresse!: string | null;
  @str("Jamais servi pour une personne physique ni pour un porteur de nature inconnue.")
  banId!: string | null;
  @str("Identifiant du bâtiment (RNB).")
  rnbId!: string | null;
  @str("Identifiant de l'établissement scolaire (UAI).")
  uai!: string | null;
  @num("Jamais servie pour une personne physique ni pour un porteur de nature inconnue.")
  latitude!: number | null;
  @num("Jamais servie pour une personne physique ni pour un porteur de nature inconnue.")
  longitude!: number | null;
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

export class LienPlanV2Dto {
  @ApiProperty({ format: "uuid" })
  planTransitionId!: string;
  @str("`Proposé`, `Confirmé` ou `Infirmé`.")
  statutLien!: string | null;
  @str(ORIGINE)
  origine!: string | null;
  @ApiProperty({ description: OUVERTURE })
  ouverture!: string;
}

export class LienFicheV2Dto {
  @ApiProperty({ format: "uuid" })
  ficheActionId!: string;
  @str("`Proposé`, `Confirmé` ou `Infirmé`.")
  statutLien!: string | null;
  @str(ORIGINE)
  origine!: string | null;
  @ApiProperty({ description: OUVERTURE })
  ouverture!: string;
}

export class InstructionProjetV2Dto {
  @str("`Coût du projet`, `Dépenses éligibles` ou `Dépenses d'un dossier`.")
  budgetBase?: string | null;
  @str("SIRET du maître d'ouvrage délégué.")
  maitreOuvrageDelegueSiret?: string | null;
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
  @date()
  dateDebutPrevue!: string | null;
  @date()
  dateFinPrevue!: string | null;
  @date()
  dateDebutReelle!: string | null;
  @date()
  dateFinReelle!: string | null;
  @str("SIRET du porteur. Jamais servi pour une personne physique ni pour un porteur de nature inconnue (§5.4).")
  porteurSiret!: string | null;
  @str(
    "SIREN du porteur, tel que l'ETL le publie : déduit du SIRET, donné par la source quand elle n'a que le SIREN, ou calculé par l'ETL pour un porteur nommé. Jamais servi pour une personne physique ni pour un porteur de nature inconnue (§5.4).",
  )
  porteurSiren!: string | null;
  @str("Jamais servi pour une personne physique ni pour un porteur de nature inconnue (§5.4).")
  porteurRna!: string | null;
  @str("Catégorie juridique SIRENE du porteur, calculée par l'ETL.")
  porteurCategorieJuridique!: string | null;
  @str("Type d'acteur du porteur, calculé par l'ETL.")
  porteurTypeActeur!: string | null;
  @str(
    "Dit pourquoi la ligne est servie réduite : `Personne physique` ou `Nature inconnue` (§5.4). Null quand la ligne n'est pas réduite. Un `porteurSiret` vide avec cette marque vient de la protection, non de la source.",
  )
  porteurProtection!: string | null;
  @str(
    "La collectivité, ou le groupement de collectivités, dont le projet relève. C'est la collectivité que la source désigne comme responsable (par exemple, celle qui déclare et suit le projet dans son outil) ; à défaut, le porteur s'il est une collectivité ; sinon rien. Elle n'est jamais déduite du lieu du projet, qui est dans `implantation`. Elle n'est jamais servie pour une personne physique ni pour un porteur de nature inconnue (§5.4).",
  )
  collectiviteResponsableSiren!: string | null;
  @strList(
    "Lieux où le projet est situé, au niveau le plus fin connu, en codes préfixés `COM-` (commune), `DEP-` (département) ou `REG-` (région). Jamais le siège du porteur. Vide si le lieu est inconnu.",
  )
  implantation!: string[];
  @strList()
  besoins!: string[];
  @ApiProperty({
    type: "object",
    additionalProperties: true,
    description:
      'Pour chaque champ servi dont la valeur a été calculée ou choisie entre plusieurs sources : `{ provenance, origine }` (`Déclaré`, `Instruit`, `Publié` ou `Calculé`). Un champ absent vient tel quel de la seule provenance de l\'objet. Exemple : `{ "phase": { "provenance": "mec", "origine": "Déclaré" } }`.',
  })
  origines!: Record<string, { provenance: string; origine: string }>;
  @ApiProperty({ description: OUVERTURE })
  ouverture!: string;
  @ApiPropertyOptional({ type: InstructionProjetV2Dto, description: INSTRUCTION })
  instruction?: InstructionProjetV2Dto;
  @ApiProperty({ type: [FinancementV2Dto] })
  financements!: FinancementV2Dto[];
  @ApiProperty({ type: [ProvenanceV2Dto] })
  provenances!: ProvenanceV2Dto[];
  @ApiProperty({ type: [LabelV2Dto] })
  labels!: LabelV2Dto[];
  @ApiProperty({ type: [LocalisationV2Dto] })
  localisations!: LocalisationV2Dto[];
  @ApiProperty({ type: [ParticipationV2Dto] })
  participations!: ParticipationV2Dto[];
  @ApiProperty({ type: [LienPlanV2Dto] })
  plans!: LienPlanV2Dto[];
  @ApiProperty({ type: [LienFicheV2Dto] })
  fiches!: LienFicheV2Dto[];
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
