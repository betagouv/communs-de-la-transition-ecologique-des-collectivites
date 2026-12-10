import { BadRequestException } from "@nestjs/common";
import {
  Acces,
  decodeCursorV2,
  departementDeCommune,
  estPersonnePhysique,
  encodeCursorV2,
  splitImplantation,
  toFinancementV2,
  toLocalisationV2,
  toProjetV2,
} from "./consultation-v2-projection";

const INTERNE: Acces = { ouvertures: ["ouvert", "public_sans_licence", "interne"], etat: true, interdites: [] };
const OPEN: Acces = { ouvertures: ["ouvert", "public_sans_licence"], etat: false, interdites: [] };

const ID = "00000000-0000-5000-8000-000000000001";
const PROJET = {
  id: ID,
  nom: "Rénovation de l'école",
  budget_previsionnel_ht: 200000,
  porteur_siret: "21750001600019",
  porteur_rna: null,
  porteur_categorie_juridique: "7210",
  implantation: ["COM-75056", "COM-2A004", "COM-97101", "DEP-33"],
  territoire_concerne: ["75056"],
  priorisation: "Haute",
  ouverture: "ouvert",
  _source: "mec",
  colonne_inconnue: "ne doit pas sortir",
};

describe("splitImplantation", () => {
  it("separates prefixed communes and departments, and derives the departments of the communes", () => {
    expect(splitImplantation(["COM-75056", "COM-2A004", "COM-97101", "DEP-33", "REG-11", "XXX-1"])).toEqual({
      communes: ["75056", "2A004", "97101"],
      departements: ["2A", "33", "75", "971"],
    });
  });

  it("is empty for a missing list", () => {
    expect(splitImplantation(null)).toEqual({ communes: [], departements: [] });
  });
});

describe("departementDeCommune", () => {
  it.each([
    ["75056", "75"],
    ["01001", "01"],
    ["2B033", "2B"],
    ["97411", "974"],
    ["98714", "987"],
  ])("%s is in department %s", (insee, dep) => {
    expect(departementDeCommune(insee)).toBe(dep);
  });
});

describe("toProjetV2", () => {
  it("serves the schema v1 camelCase names, a derived porteurSiren and only whitelisted columns", () => {
    const dto = toProjetV2(PROJET, INTERNE);
    expect(dto).toMatchObject({
      id: ID,
      nom: "Rénovation de l'école",
      budgetPrevisionnelHT: 200000,
      porteurSiret: "21750001600019",
      porteurSiren: "217500016",
      communesImplantation: ["75056", "2A004", "97101"],
      departementsImplantation: ["2A", "33", "75", "971"],
      territoireConcerne: ["75056"],
      ouverture: "ouvert",
      numeroProjet: null,
      porteurTypeActeur: null,
    });
    expect(dto).not.toHaveProperty("_source");
    expect(dto).not.toHaveProperty("colonne_inconnue");
    expect(dto).not.toHaveProperty("colonneInconnue");
  });

  it("serves the level E field only to State services", () => {
    expect(toProjetV2(PROJET, INTERNE).priorisation).toBe("Haute");
    expect(toProjetV2(PROJET, OPEN)).not.toHaveProperty("priorisation");
  });

  it("never serves the porteur identifiers of a natural person (category 1000)", () => {
    const dto = toProjetV2(
      { ...PROJET, porteur_categorie_juridique: "1000", porteur_siret: "12345678900019", porteur_rna: "W123" },
      INTERNE,
    );
    expect(dto.porteurSiret).toBeNull();
    expect(dto.porteurSiren).toBeNull();
    expect(dto.porteurRna).toBeNull();
    expect(dto.porteurCategorieJuridique).toBe("1000");
  });
});

describe("porteurSiren", () => {
  it("serves the read-model porteur_siren, even when the source gives no SIRET", () => {
    const dto = toProjetV2({ ...PROJET, porteur_siret: null, porteur_siren: "213300635" }, INTERNE);
    expect(dto).toMatchObject({ porteurSiret: null, porteurSiren: "213300635" });
  });

  it("falls back to the prefix of a 14-digit SIRET only when porteur_siren is null", () => {
    expect(toProjetV2({ ...PROJET, porteur_siren: null }, INTERNE).porteurSiren).toBe("217500016");
    expect(toProjetV2({ ...PROJET, porteur_siren: "999999999" }, INTERNE).porteurSiren).toBe("999999999");
    expect(toProjetV2({ ...PROJET, porteur_siret: "2175", porteur_siren: null }, INTERNE).porteurSiren).toBeNull();
  });

  it("never serves the SIREN of a natural person, whichever column carries it", () => {
    const dto = toProjetV2({ ...PROJET, porteur_categorie_juridique: "1000", porteur_siren: "123456789" }, INTERNE);
    expect(dto.porteurSiren).toBeNull();
  });
});

describe("natural persons when the category is not published", () => {
  it("masks nothing: the protection depends on the juridical category published by the ETL", () => {
    const dto = toProjetV2({ ...PROJET, porteur_categorie_juridique: null, porteur_rna: "W123" }, INTERNE);
    expect(dto).toMatchObject({ porteurSiret: "21750001600019", porteurSiren: "217500016", porteurRna: "W123" });
    expect(toLocalisationV2({ adresse: "1 rue X", latitude: 1 }, estPersonnePhysique(null))).toMatchObject({
      adresse: "1 rue X",
      latitude: 1,
    });
  });
});

describe("toFinancementV2", () => {
  const FIN = {
    id: ID,
    financeur: "État (DGCL)",
    montant_attribue: 80000,
    assiette_eligible_ht: 1,
    motif_cloture: "Inéligible",
    motif_cloture_confiance: 0.5,
    rang_priorite: 3,
    beneficiaire_siret: "12345678900019",
    beneficiaire_rna: null,
    beneficiaire_categorie_juridique: "1000",
    ouverture: "ouvert",
    _source: "dun",
  };

  it("serves level E fields to State services only", () => {
    const interne = toFinancementV2(FIN, [], INTERNE);
    expect(interne).toMatchObject({ motifCloture: "Inéligible", motifClotureConfiance: 0.5, rangPriorite: 3 });
    const ouvert = toFinancementV2(FIN, [], OPEN);
    for (const champ of ["motifCloture", "motifClotureConfiance", "rangPriorite"]) {
      expect(ouvert).not.toHaveProperty(champ);
    }
    expect(ouvert.assietteEligibleHT).toBe(1);
    expect(ouvert).not.toHaveProperty("_source");
  });

  it("never serves the identifiers of a natural person beneficiary", () => {
    const dto = toFinancementV2(FIN, [], INTERNE);
    expect(dto.beneficiaireSiret).toBeNull();
    expect(dto.beneficiaireRna).toBeNull();
  });
});

describe("toLocalisationV2", () => {
  const LOC = {
    adresse: "1 rue X",
    ban_id: "b",
    latitude: 48.8,
    longitude: 2.3,
    commune_insee: "75056",
    ouverture: "ouvert",
  };

  it("keeps the precise location of a legal entity", () => {
    expect(toLocalisationV2(LOC, false)).toMatchObject({ adresse: "1 rue X", latitude: 48.8, communeInsee: "75056" });
  });

  it("drops address and coordinates for a natural person, keeping the commune", () => {
    expect(toLocalisationV2(LOC, true)).toMatchObject({
      adresse: null,
      banId: null,
      latitude: null,
      longitude: null,
      communeInsee: "75056",
    });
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
