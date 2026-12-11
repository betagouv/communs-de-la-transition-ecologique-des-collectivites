import { BadRequestException } from "@nestjs/common";
import {
  Acces,
  decodeCursorV2,
  encodeCursorV2,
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

describe("toProjetV2", () => {
  it("serves the schema v1 camelCase names, a derived porteurSiren and only whitelisted columns", () => {
    const dto = toProjetV2(PROJET, INTERNE);
    expect(dto).toMatchObject({
      id: ID,
      nom: "Rénovation de l'école",
      budgetPrevisionnelHT: 200000,
      porteurSiret: "21750001600019",
      porteurSiren: "217500016",
      implantation: ["COM-75056", "COM-2A004", "COM-97101", "DEP-33"],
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
    beneficiaire_categorie_juridique: "5710",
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

  it("serves the beneficiary as the read-model publishes it", () => {
    expect(toFinancementV2(FIN, [], OPEN)).toMatchObject({
      beneficiaireSiret: "12345678900019",
      beneficiaireRna: null,
    });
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

  it("serves the location as the read-model publishes it, in camelCase", () => {
    expect(toLocalisationV2(LOC)).toEqual({
      adresse: "1 rue X",
      banId: "b",
      latitude: 48.8,
      longitude: 2.3,
      communeInsee: "75056",
      origine: null,
      ouverture: "ouvert",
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
