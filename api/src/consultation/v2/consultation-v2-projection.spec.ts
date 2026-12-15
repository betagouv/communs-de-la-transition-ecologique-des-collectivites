import { BadRequestException } from "@nestjs/common";
import { DECORATORS } from "@nestjs/swagger/dist/constants";
import { PgDialect } from "drizzle-orm/pg-core";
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
  FinancementV2Dto,
  InstructionFinancementV2Dto,
  InstructionProjetV2Dto,
  LabelV2Dto,
  LienFicheV2Dto,
  LienPlanV2Dto,
  LocalisationV2Dto,
  ParticipationV2Dto,
  ProjetV2Dto,
  ProvenanceV2Dto,
} from "./dto/projet-v2.dto";
import { READ_MODEL_DDL } from "./read-model-v2.fixture";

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
  porteur_protection: null,
  implantation: ["COM-75056", "DEP-33"],
  // columns the ETL keeps in the base but the v2 does not serve
  territoire_concerne: ["75056"],
  identifiants_rnb: ["RNB-1"],
  identifiants_uai: ["0750001A"],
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
      porteurProtection: null,
      implantation: ["COM-75056", "DEP-33"],
      origines: { phase: { provenance: "mec", origine: "Déclaré" } },
      ouverture: "ouvert",
    });
  });

  it("serves in `origines` the keys of the fields served to the caller only", () => {
    const row = {
      ...PROJET,
      origines: {
        phase: { provenance: "mec", origine: "Déclaré" },
        budgetBase: { provenance: "mec", origine: "Déclaré" },
        maitreOuvrageDelegueSiret: { provenance: "mec", origine: "Déclaré" },
        territoireConcerne: { provenance: "mec", origine: "Calculé" },
        identifiantsRnb: { provenance: "mec", origine: "Déclaré" },
        identifiantsUai: { provenance: "mec", origine: "Déclaré" },
      },
    };
    expect(Object.keys(serialiser<ProjetV2Dto>("projets_operationnels", row, OPEN).origines)).toEqual(["phase"]);
    expect(Object.keys(serialiser<ProjetV2Dto>("projets_operationnels", row, INTERNE).origines).sort()).toEqual([
      "budgetBase",
      "maitreOuvrageDelegueSiret",
      "phase",
    ]);
  });

  it("serves a provenance as its key and its apport, nothing of the internal trace", () => {
    const trace = {
      provenance: "dgcl",
      id_source: "dgcl-1",
      apport: "Projet",
      rapprochement: "Fusionné",
      date_collecte: "2026-12-01",
      ouverture: "ouvert",
    };
    expect(serialiser("provenances", trace, OPEN)).toEqual({
      provenance: "dgcl",
      idSource: "dgcl-1",
      apport: "Projet",
    });
  });

  it("serves the SIREN of the beneficiary, and rnbId and uai on a point of `localisations`", () => {
    expect(serialiser<FinancementV2Dto>("financements", { id: ID, beneficiaire_siren: "217500016" }, OPEN)).toEqual({
      id: ID,
      beneficiaireSiren: "217500016",
    });
    const fin = { id: ID, beneficiaire_rna: "W1", beneficiaire_categorie_juridique: "7210", dispositif_code: "D1" };
    expect(serialiser<FinancementV2Dto>("financements", fin, OPEN)).toEqual({ id: ID, dispositifCode: "D1" });
    const protege = { ...PROJET, porteur_protection: "Nature inconnue" };
    expect(serialiser<ProjetV2Dto>("projets_operationnels", protege, OPEN).porteurProtection).toBe("Nature inconnue");
    const point = { adresse: "1 rue", rnb_id: "RNB-1", uai: "0750001A", commune_insee: "75056", ouverture: "ouvert" };
    expect(serialiser("localisations", point, OPEN)).toEqual({
      adresse: "1 rue",
      rnbId: "RNB-1",
      uai: "0750001A",
      ouverture: "ouvert",
    });
    expect(serialiser("liens_projets_plans", { plan_transition_id: ID, date_lien: "2026-01-01" }, OPEN)).toEqual({
      planTransitionId: ID,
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
  const IMBRIQUEES = ["financements", "provenances", "labels", "localisations", "participations", "plans", "fiches"];
  const colonnes = (table: TableDiffusee, niveau: Niveau): string[] =>
    Object.entries(PROFIL_DIFFUSION[table])
      .filter(([, n]) => n === niveau)
      .map(([colonne]) => camel(colonne));
  it.each<[TableDiffusee, object, object | null]>([
    ["projets_operationnels", ProjetV2Dto.prototype, InstructionProjetV2Dto.prototype],
    ["financements", FinancementV2Dto.prototype, InstructionFinancementV2Dto.prototype],
    ["provenances", ProvenanceV2Dto.prototype, null],
    ["classifications", LabelV2Dto.prototype, null],
    ["localisations", LocalisationV2Dto.prototype, null],
    ["participations", ParticipationV2Dto.prototype, null],
    ["liens_projets_plans", LienPlanV2Dto.prototype, null],
    ["liens_projets_fiches", LienFicheV2Dto.prototype, null],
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

describe("the profile and the read-model DDL of the fixture", () => {
  // columns of each `CREATE TABLE read_model.<table>` of the fixture, as the ETL names them
  const colonnesDuDdl = (): Map<string, Set<string>> => {
    const tables = new Map<string, Set<string>>();
    for (const ddl of READ_MODEL_DDL) {
      const texte = new PgDialect().sqlToQuery(ddl).sql;
      const table = /^CREATE TABLE read_model\.(\w+) \(/.exec(texte)?.[1];
      if (!table) continue;
      const colonnes = texte
        .split("\n")
        .map((ligne) => /^\s*([a-z_]+) [a-z]/.exec(ligne)?.[1])
        .filter((c): c is string => !!c && c !== "primary");
      tables.set(table, new Set(colonnes));
    }
    return tables;
  };
  it("lists only columns the read-model publishes", () => {
    const ddl = colonnesDuDdl();
    for (const [table, colonnes] of Object.entries(PROFIL_DIFFUSION)) {
      for (const colonne of Object.keys(colonnes)) {
        expect([table, colonne, ddl.get(table)?.has(colonne)]).toEqual([table, colonne, true]);
      }
    }
  });
});

describe("the Swagger contract, spec v1", () => {
  const meta = (dto: object, propriete: string) =>
    Reflect.getMetadata(DECORATORS.API_MODEL_PROPERTIES, dto, propriete) as {
      description?: string;
      nullable?: boolean;
      required?: boolean;
    };
  it.each(["statut", "dateStatut", "origine"])("financement.%s is required and not nullable (§3.2)", (champ) => {
    const m = meta(FinancementV2Dto.prototype, champ);
    expect(m.nullable).not.toBe(true);
    expect(m.required).not.toBe(false);
  });
  it("lists every status of §3.3 and points to it", () => {
    const d = meta(FinancementV2Dto.prototype, "statut").description!;
    for (const s of ["Envisagé", "Déposé", "En instruction", "Obtenu", "Refusé", "Abandonné", "Annulé"]) {
      expect(d).toContain(s);
    }
    expect(d).toContain("§3.3");
  });
  it("defines the payeur as differing from the instructeur (§4.6)", () => {
    expect(meta(InstructionFinancementV2Dto.prototype, "payeur").description).toContain("diffère de l'instructeur");
  });
  it("takes the definition of the collectivité responsable from §3.1", () => {
    const d = meta(ProjetV2Dto.prototype, "collectiviteResponsableSiren").description!;
    expect(d).toContain("C'est la collectivité que la source désigne comme responsable");
    expect(d).toContain("jamais déduite du lieu");
  });
  it("serves nothing of a stale description", () => {
    const d = (dto: object, p: string) => meta(dto, p).description ?? "";
    expect(d(ProjetV2Dto.prototype, "porteurCategorieJuridique")).not.toContain("Vide tant que");
    expect(d(ProjetV2Dto.prototype, "porteurTypeActeur")).not.toContain("Vide tant que");
    expect(d(FinancementV2Dto.prototype, "montantAttribue")).toContain("Annulé");
    expect(d(ProjetV2Dto.prototype, "porteurSiret")).toContain("nature inconnue");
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
