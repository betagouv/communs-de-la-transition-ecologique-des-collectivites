import { BadRequestException, Controller, Get, Param, Query, Req, UseGuards } from "@nestjs/common";
import { Request } from "express";
import { ApiBearerAuth, ApiOperation, ApiParam, ApiQuery, ApiResponse, ApiTags } from "@nestjs/swagger";
import { ApiKeyGuard } from "@/auth/api-key-guard";
import { ApiEndpointResponses } from "@/shared/decorator/api-response.decorator";
import { TrackApiUsage } from "@/shared/decorator/track-api-usage.decorator";
import { ConsultationV2Service, ProjetsV2Params } from "./consultation-v2.service";
import { ProjetV2Dto, ProjetsV2Response, PublicationV2Response } from "./dto/projet-v2.dto";

type RawQuery = Record<string, string | string[] | undefined>;

// First occurrence of a param (a repeated param arrives as an array through Express).
const first = (v: string | string[] | undefined): string | undefined => (Array.isArray(v) ? v[0] : v);

const nonEmpty = (value: string | undefined): string | undefined => {
  const trimmed = value?.trim();
  return trimmed === "" ? undefined : trimmed;
};

const toLimit = (value: string | undefined, def: number, max: number): number => {
  const n = value == null ? NaN : Number(value);
  return Math.min(Math.max(Number.isFinite(n) ? Math.floor(n) : def, 1), max);
};

// Same bounds as the bulk read of the v1: pages of 200 by default, 1000 at most.
const LIMIT = { def: 200, max: 1000 };

// Metropolitan departments (01 to 95, 2A, 2B), overseas departments (971 to 978) and collectivities (98x).
const DEPARTEMENT_REGEX = /^(0[1-9]|[1-8]\d|9[0-5]|2[AB]|97[1-8]|98\d)$/;
const REGION_REGEX = /^\d{2,3}$/;
const SIREN_REGEX = /^\d{9}$/;
const ANNEE_MIN = 1900;
const ANNEE_MAX = 2100;

const checked = (value: string | undefined, regex: RegExp, message: string): string | undefined => {
  if (value !== undefined && !regex.test(value)) throw new BadRequestException(message);
  return value;
};

const parseAnnee = (value: string | undefined): number | undefined => {
  if (value === undefined) return undefined;
  const year = /^\d{4}$/.test(value) ? Number(value) : NaN;
  if (!(year >= ANNEE_MIN && year <= ANNEE_MAX)) {
    throw new BadRequestException("annee invalide (attendu : une année sur 4 chiffres)");
  }
  return year;
};

const parseParams = (query: RawQuery): ProjetsV2Params => {
  const departement = checked(
    nonEmpty(first(query.departement)),
    DEPARTEMENT_REGEX,
    "departement invalide (attendu : code INSEE, ex. 59, 2A, 974)",
  );
  const region = checked(nonEmpty(first(query.region)), REGION_REGEX, "region invalide (attendu : code INSEE, ex. 32)");
  if (departement && region) throw new BadRequestException("Préciser departement ou region, pas les deux");
  return {
    departement,
    region,
    porteurSiren: checked(
      nonEmpty(first(query.porteurSiren)),
      SIREN_REGEX,
      "porteurSiren invalide (attendu : 9 chiffres)",
    ),
    collectiviteResponsableSiren: checked(
      nonEmpty(first(query.collectiviteResponsableSiren)),
      SIREN_REGEX,
      "collectiviteResponsableSiren invalide (attendu : 9 chiffres)",
    ),
    provenance: nonEmpty(first(query.provenance)),
    financeur: nonEmpty(first(query.financeur)),
    annee: parseAnnee(nonEmpty(first(query.annee))),
    typeActeur: nonEmpty(first(query.typeActeur)),
    natureObjet: nonEmpty(first(query.natureObjet)),
    limit: toLimit(first(query.limit), LIMIT.def, LIMIT.max),
    cursor: nonEmpty(first(query.cursor)),
  };
};

const REGIME =
  "Accès restreint aux services de l'État (clé d'API dédiée), en lecture seule. Ce n'est pas un jeu de données ouvert. " +
  "Sert le read-model publié chaque nuit par l'ETL, au schéma commun v1 : chaque projet est servi avec ses ressources " +
  "liées imbriquées (financements, provenances, classifications, localisations, participations, liens aux plans et " +
  "fiches d'action). Deux verrous se combinent, fail-closed : la ligne (`ouverture` : `ouvert` et `public_sans_licence` " +
  "pour tous, `interne` pour les services de l'État habilités ; `bloque`, null et toute valeur inconnue ne sont servis à " +
  "personne) et le champ (niveau É du schéma réservé aux services de l'État ; personnes physiques §7.3 : ni identifiants " +
  "du porteur ou du bénéficiaire, ni adresse ni coordonnées, pour la catégorie juridique 1000 ; cette protection dépend de " +
  "`porteurCategorieJuridique` tel que publié par l'ETL et ne s'applique pas tant qu'il est vide : la V2 ne doit pas être " +
  "activée tant que le read-model ne le publie pas). Une ligne tracée dans une source restreinte pour l'appelant " +
  "est exclue. Le champ `ouverture` dit ce qui peut être republié. Le read-model contient aussi des lignes `bloque` : elles ne sont jamais servies.";

@ApiBearerAuth()
@ApiTags("Consultation v2")
@Controller()
@UseGuards(ApiKeyGuard)
export class ConsultationV2Controller {
  constructor(private readonly consultationService: ConsultationV2Service) {}

  @TrackApiUsage()
  @Get("consultation/v2/projets")
  @ApiOperation({
    summary: "Projets du read-model (schéma commun v1), avec leurs ressources liées, paginés par curseur",
    description:
      `${REGIME} Les projets sont servis par identifiant croissant. Parcours : appeler sans \`cursor\`, puis repasser ` +
      "`nextCursor` jusqu'à obtenir null. Chaque page porte `publication` : si elle change d'une page à l'autre, le " +
      "read-model a été republié pendant le parcours, le reprendre du début. Filtres combinés par « et ». Un projet " +
      "est situé par ses communes ou départements d'implantation, jamais par le siège de son porteur. " +
      "`financeur` et `annee` portent sur une même aide. L'API est limitée à 50 requêtes par minute et par adresse IP.",
  })
  @ApiQuery({
    name: "departement",
    required: false,
    description: "Code du département d'implantation, ex. 59, 2A, 974.",
  })
  @ApiQuery({
    name: "region",
    required: false,
    description: "Code INSEE de la région d'implantation, ex. 32 (exclusif de `departement`).",
  })
  @ApiQuery({ name: "porteurSiren", required: false, description: "SIREN du porteur (9 chiffres)." })
  @ApiQuery({
    name: "collectiviteResponsableSiren",
    required: false,
    description: "SIREN de la collectivité responsable (9 chiffres).",
  })
  @ApiQuery({
    name: "provenance",
    required: false,
    description: "Provenance du projet, ex. dgcl, fonds-vert, agences-eau.",
  })
  @ApiQuery({ name: "financeur", required: false, description: "Financeur d'une aide du projet, valeur exacte." })
  @ApiQuery({
    name: "annee",
    required: false,
    description: "Année d'une aide du projet : année de `dateDecision`, à défaut `anneeProgrammation`.",
  })
  @ApiQuery({ name: "typeActeur", required: false, description: "Type d'acteur du porteur." })
  @ApiQuery({ name: "natureObjet", required: false, description: "Nature de l'objet, ex. Projet, Indéterminé." })
  @ApiQuery({ name: "cursor", required: false, description: "Valeur `nextCursor` de la page précédente." })
  @ApiQuery({ name: "limit", required: false, description: "Défaut 200, borné à 1..1000." })
  @ApiEndpointResponses({ successStatus: 200, response: ProjetsV2Response, description: "Page de projets" })
  @ApiResponse({ status: 503, description: "Read-model indisponible dans cet environnement" })
  projets(@Query() query: RawQuery, @Req() request: Request): Promise<ProjetsV2Response> {
    return this.consultationService.projets(parseParams(query), request.serviceType!);
  }

  @TrackApiUsage()
  @Get("consultation/v2/projets/:id")
  @ApiOperation({
    summary: "Un projet du read-model, avec ses ressources liées",
    description: `${REGIME} 404 si le projet n'existe pas ou n'est pas ouvert à l'appelant.`,
  })
  @ApiParam({ name: "id", description: "Identifiant du projet (UUID)." })
  @ApiEndpointResponses({ successStatus: 200, response: ProjetV2Dto, description: "Projet" })
  @ApiResponse({ status: 503, description: "Read-model indisponible dans cet environnement" })
  projet(@Param("id") id: string, @Req() request: Request): Promise<ProjetV2Dto> {
    return this.consultationService.projet(id, request.serviceType!);
  }

  @TrackApiUsage()
  @Get("consultation/v2/publication")
  @ApiOperation({
    summary: "Dernière publication du read-model : date, empreinte, comptes",
    description:
      "Dit de quand datent les données servies. `comptes` (nombre de lignes par table, toutes ouvertures confondues) " +
      "n'est servi qu'aux services de l'État habilités aux données internes, null sinon.",
  })
  @ApiEndpointResponses({ successStatus: 200, response: PublicationV2Response, description: "Publication" })
  @ApiResponse({ status: 503, description: "Read-model indisponible dans cet environnement" })
  publication(@Req() request: Request): Promise<PublicationV2Response> {
    return this.consultationService.publication(request.serviceType!);
  }
}
