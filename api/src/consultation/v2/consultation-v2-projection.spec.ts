import { BadRequestException } from "@nestjs/common";
import { DECORATORS } from "@nestjs/swagger/dist/constants";
import {
  Acces,
  camel,
  decodeCursorV2,
  encodeCursorV2,
  Niveau,
  PROFIL_DIFFUSION,
  serialiser,
  TableDiffusee,
} from "./consultation-v2-projection";
import {
  ClassificationV2Dto,
  FinancementV2Dto,
  InstructionFinancementV2Dto,
  InstructionProjetV2Dto,
  LienProjetFicheV2Dto,
  LienProjetPlanV2Dto,
  LocalisationV2Dto,
  ParticipationV2Dto,
  ProjetV2Dto,
  ProvenanceV2Dto,
} from "./dto/projet-v2.dto";

const INTERNE: Acces = { ouvertures: ["ouvert", "public_sans_licence", "interne"], etat: true, interdites: [] };
const OPEN: Acces = { ouvertures: ["ouvert", "public_sans_licence"], etat: false, interdites: [] };

const ID = "00000000-0000-5000-8000-000000000001";
const PROJET = {
  id: ID,
  nom: "Rénovation de l'école",
  budget_previsionnel_ht: 200000,
  budget_base: "Coût du projet",
  porteur_siret: "21750001600019",
  porteur_siren: "217500016",
  porteur_rna: null,
  porteur_categorie_juridique: "7210",
  implantation: ["COM-75056", "DEP-33"],
  territoire_concerne: null,
  origines: { phase: { provenance: "mec", origine: "Déclaré" } },
  ouverture: "ouvert",
  _source: "mec",
  colonne_inconnue: "ne doit pas sortir",
};

describe("serialiser", () => {
  it("serves the listed columns in camelCase, never _source nor a column the profile does not list", () => {
    const dto = serialiser<ProjetV2Dto>("projets_operationnels", PROJET, OPEN);
    expect(dto).toEqual({
      id: ID,
      nom: "Rénovation de l'école",
      budgetPrevisionnelHT: 200000,
      porteurSiret: "21750001600019",
      porteurSiren: "217500016",
      porteurRna: null,
      porteurCategorieJuridique: "7210",
      implantation: ["COM-75056", "DEP-33"],
      territoireConcerne: [],
      origines: { phase: { provenance: "mec", origine: "Déclaré" } },
      ouverture: "ouvert",
    });
  });

  it("leaves out a listed column the read-model does not publish", () => {
    expect(serialiser<ProjetV2Dto>("projets_operationnels", PROJET, OPEN)).not.toHaveProperty("dateDebutPrevue");
  });

  it("serves the fields reserved to State services in an `instruction` block, to holders of interne_etat only", () => {
    const fin = {
      id: ID,
      montant_attribue: 80000,
      assiette_eligible_ht: 100000,
      taux_aide: 0.8,
      payeur: "Agence de services et de paiement",
      reference_decision: "ARR-1",
      motif_cloture: "Inéligible",
      ouverture: "ouvert",
    };
    const interne = serialiser<FinancementV2Dto>("financements", fin, INTERNE);
    const ouvert = serialiser<FinancementV2Dto>("financements", fin, OPEN);
    expect(interne.instruction).toEqual({
      assietteEligibleHT: 100000,
      tauxAide: 0.8,
      payeur: "Agence de services et de paiement",
      referenceDecision: "ARR-1",
      motifCloture: "Inéligible",
    });
    for (const champ of ["assietteEligibleHT", "tauxAide", "payeur", "referenceDecision", "motifCloture"]) {
      expect(interne).not.toHaveProperty(champ);
    }
    expect(ouvert).not.toHaveProperty("instruction");
    expect(ouvert.montantAttribue).toBe(80000);
    expect(serialiser<ProjetV2Dto>("projets_operationnels", PROJET, OPEN)).not.toHaveProperty("instruction");
    expect(serialiser<ProjetV2Dto>("projets_operationnels", PROJET, OPEN)).not.toHaveProperty("budgetBase");
    expect(serialiser<ProjetV2Dto>("projets_operationnels", PROJET, INTERNE)).not.toHaveProperty("budgetBase");
    expect(serialiser<ProjetV2Dto>("projets_operationnels", PROJET, INTERNE).instruction?.budgetBase).toBe(
      "Coût du projet",
    );
  });

  it("serves an empty instruction value as null", () => {
    const fin = { id: ID, taux_aide: null, ouverture: "ouvert" };
    expect(serialiser<FinancementV2Dto>("financements", fin, INTERNE).instruction).toEqual({ tauxAide: null });
  });

  it("reserves to the State the Instruction module and the internal model of schema v1 B", () => {
    const reserves = Object.entries(PROFIL_DIFFUSION).flatMap(([table, colonnes]) =>
      Object.entries(colonnes)
        .filter(([, niveau]) => niveau === "etat")
        .map(([colonne]) => `${table}.${colonne}`),
    );
    expect(reserves.sort()).toEqual(
      [
        "financements.assiette_eligible_ht",
        "financements.etat_engagement",
        "financements.motif_cloture",
        "financements.motif_cloture_confiance",
        "financements.payeur",
        "financements.rang_priorite",
        "financements.reference_autre",
        "financements.reference_decision",
        "financements.taux_aide",
        "projets_operationnels.budget_base",
        "projets_operationnels.maitre_ouvrage_delegue_siret",
      ].sort(),
    );
  });
});

describe("the Swagger contract", () => {
  // The DTOs document what serialiser serves: the same fields, nested resources aside.
  const proprietes = (dto: object): string[] =>
    ((Reflect.getMetadata(DECORATORS.API_MODEL_PROPERTIES_ARRAY, dto) as string[]) ?? []).map((p) => p.slice(1));
  const description = (dto: object, propriete: string): string =>
    (Reflect.getMetadata(DECORATORS.API_MODEL_PROPERTIES, dto, propriete) as { description?: string })?.description ??
    "";
  const IMBRIQUEES = [
    "financements",
    "provenances",
    "classifications",
    "localisations",
    "participations",
    "liensProjetsPlans",
    "liensProjetsFiches",
  ];
  const colonnes = (table: TableDiffusee, niveau: Niveau): string[] =>
    Object.entries(PROFIL_DIFFUSION[table])
      .filter(([, n]) => n === niveau)
      .map(([colonne]) => camel(colonne));
  it.each<[TableDiffusee, object, object | null]>([
    ["projets_operationnels", ProjetV2Dto.prototype, InstructionProjetV2Dto.prototype],
    ["financements", FinancementV2Dto.prototype, InstructionFinancementV2Dto.prototype],
    ["provenances", ProvenanceV2Dto.prototype, null],
    ["classifications", ClassificationV2Dto.prototype, null],
    ["localisations", LocalisationV2Dto.prototype, null],
    ["participations", ParticipationV2Dto.prototype, null],
    ["liens_projets_plans", LienProjetPlanV2Dto.prototype, null],
    ["liens_projets_fiches", LienProjetFicheV2Dto.prototype, null],
  ])("%s: the DTOs list exactly the columns of the profile", (table, dto, instruction) => {
    const tous = colonnes(table, "tous");
    expect(
      proprietes(dto)
        .filter((p) => !IMBRIQUEES.includes(p))
        .sort(),
    ).toEqual((instruction ? [...tous, "instruction"] : tous).sort());
    // the `etat` columns live in the instruction block, the only property that says it is reserved
    expect(instruction ? proprietes(instruction).sort() : []).toEqual(colonnes(table, "etat").sort());
    for (const propriete of proprietes(dto)) {
      expect([propriete, description(dto, propriete).includes("Réservé aux services de l'État")]).toEqual([
        propriete,
        propriete === "instruction",
      ]);
    }
    for (const propriete of instruction ? proprietes(instruction) : []) {
      expect(description(instruction!, propriete)).not.toContain("Réservé aux services de l'État");
    }
  });
});

describe("cursor", () => {
  it("round-trips an id", () => {
    expect(decodeCursorV2(encodeCursorV2(ID))).toBe(ID);
  });

  it.each([
    "",
    "pas-un-curseur",
    Buffer.from('{"i":"x"}').toString("base64url"),
    Buffer.from("{}").toString("base64url"),
  ])("rejects %p with a 400", (token) => {
    expect(() => decodeCursorV2(token)).toThrow(BadRequestException);
  });
});
