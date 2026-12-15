import { readFileSync } from "node:fs";
import { join } from "node:path";
import { TestingModule } from "@nestjs/testing";
import { BadRequestException, NotFoundException, ServiceUnavailableException } from "@nestjs/common";
import { inArray, sql } from "drizzle-orm";
import { teardownTestModule, testModule } from "@test/helpers/test-module";
import { TestDatabaseService } from "@test/helpers/test-database.service";
import { refCommunes, refDepartements, refRegions, services } from "@database/schema";
import { ConsultationV2Service, ProjetsV2Params } from "./consultation-v2.service";
import { ProjetV2Dto } from "./dto/projet-v2.dto";
import { READ_MODEL_DDL } from "./read-model-v2.fixture";

const TURGOT = "Turgot"; // holds the interne_etat scope, granted by migration 0057 (applied below)
const SANS_SCOPE = "Recoco"; // no `services` row: no data scope
const GRANT_TURGOT = readFileSync(join(__dirname, "../../../drizzle/0057_turgot_interne_etat.sql"), "utf8");

const uuid = (n: number) => `00000000-0000-5000-8000-${String(n).padStart(12, "0")}`;
const PARIS_SIREN = "217500016";
const BORDEAUX_SIREN = "213300635";
const LYON_SIREN = "216901231";

const ECOLE = uuid(1); // Paris, ouvert, two financements and two provenances
const STATION = uuid(2); // Lyon, public_sans_licence
const CRTE = uuid(3); // Bordeaux, interne
const BLOQUE = uuid(4);
const INCONNUE = uuid(5); // `ouverture` value this API does not know
const SANS_OUVERTURE = uuid(6); // NULL ouverture
const ARTISAN = uuid(7); // sole trader (category 1000), ouvert, anonymised by the ETL
const TET = uuid(8); // traced in a source the doctrine restricts
const MIXTE = uuid(9); // ouvert project with interne nested lines
const CORSE = uuid(10);
const DOM = uuid(11);
const DEPARTEMENTAL = uuid(12); // implantation given by a department only

const ECOLE_DETR = uuid(101);
const ECOLE_FV = uuid(102);
const MIXTE_OUVERT = uuid(103);
const MIXTE_INTERNE = uuid(104);
const ARTISAN_AIDE = uuid(105);
const TET_AIDE = uuid(106);

// Visible to a caller holding no scope, in id order.
const VISIBLES_SANS_SCOPE = [ECOLE, STATION, ARTISAN, MIXTE, CORSE, DOM, DEPARTEMENTAL];
// Visible to a holder of interne_etat: the above plus the interne project.
const VISIBLES_INTERNE = [ECOLE, STATION, CRTE, ARTISAN, MIXTE, CORSE, DOM, DEPARTEMENTAL];
const OPENDATA = [ECOLE, ARTISAN, MIXTE, CORSE, DOM, DEPARTEMENTAL]; // `ouvert` only

describe("ConsultationV2Service (integration, read-model)", () => {
  let service: ConsultationV2Service;
  let module: TestingModule;
  let testDbService: TestDatabaseService;

  const fresh = () => new ConsultationV2Service(testDbService);

  const insert = (table: string, row: Record<string, unknown>) =>
    testDbService.database.execute(sql`
      INSERT INTO ${sql.raw(`read_model.${table}`)}
      SELECT * FROM jsonb_populate_record(NULL::${sql.raw(`read_model.${table}`)}, ${JSON.stringify(row)}::jsonb)`);

  const projet = (id: string, nom: string, extra: Record<string, unknown> = {}) =>
    insert("projets_operationnels", {
      id,
      nom,
      ouverture: "ouvert",
      nature_objet: "Indéterminé",
      origines: {},
      _source: "interne-technique",
      ...extra,
    });

  const provenance = (objetType: string, objetId: string, source: string, idSource: string, ouverture = "ouvert") =>
    insert("provenances", {
      objet_type: objetType,
      objet_id: objetId,
      provenance: source,
      id_source: idSource,
      apport: "Projet",
      rapprochement: "Inchangé",
      date_collecte: "2026-12-01",
      ouverture,
    });

  const financement = (id: string, projetId: string, extra: Record<string, unknown>) =>
    insert("financements", { id, projet_operationnel_id: projetId, ouverture: "ouvert", _source: "dgcl", ...extra });

  const ids = (projets: ProjetV2Dto[]) => projets.map((p) => p.id);

  const walk = async (
    fetchPage: (cursor?: string) => Promise<{ data: ProjetV2Dto[]; nextCursor: string | null }>,
  ): Promise<ProjetV2Dto[]> => {
    const all: ProjetV2Dto[] = [];
    let cursor: string | undefined;
    for (let i = 0; i < 30; i++) {
      const page = await fetchPage(cursor);
      all.push(...page.data);
      if (!page.nextCursor) return all;
      cursor = page.nextCursor;
    }
    throw new Error("pagination does not terminate");
  };

  const lire = (params: Partial<ProjetsV2Params>, serviceType = SANS_SCOPE) =>
    service.projets({ limit: 50, ...params }, serviceType);

  beforeAll(async () => {
    const { module: internalModule, testDbService: tds } = await testModule();
    module = internalModule;
    testDbService = tds;
    await testDbService.database.execute(sql`DROP SCHEMA IF EXISTS read_model CASCADE`);
  });

  afterAll(async () => {
    const db = testDbService.database;
    await db.execute(sql`DROP SCHEMA IF EXISTS read_model CASCADE`);
    await db.delete(refCommunes);
    await db.delete(refDepartements);
    await db.delete(refRegions);
    await db.delete(services).where(inArray(services.name, [TURGOT]));
    await teardownTestModule(testDbService, module);
  }, 30000);

  describe("where the ETL has not built the read-model", () => {
    it("answers 503 instead of failing on a missing relation", async () => {
      const service = fresh();
      await expect(service.projets({ limit: 10 }, TURGOT)).rejects.toBeInstanceOf(ServiceUnavailableException);
      await expect(service.projet(ECOLE, TURGOT)).rejects.toBeInstanceOf(ServiceUnavailableException);
      await expect(service.publication(TURGOT)).rejects.toBeInstanceOf(ServiceUnavailableException);
      await expect(service.projetsExport("opendata", { limit: 10 })).rejects.toBeInstanceOf(
        ServiceUnavailableException,
      );
    });

    it("also answers 503 when the schema exists but a table is missing", async () => {
      const db = testDbService.database;
      await db.execute(sql`CREATE SCHEMA read_model`);
      try {
        await expect(fresh().projets({ limit: 10 }, TURGOT)).rejects.toBeInstanceOf(ServiceUnavailableException);
      } finally {
        await db.execute(sql`DROP SCHEMA read_model CASCADE`);
      }
    });
  });

  describe("with the read-model", () => {
    beforeAll(async () => {
      const db = testDbService.database;
      for (const ddl of READ_MODEL_DDL) await db.execute(ddl);

      await insert("_publication", {
        publie_le: "2026-12-08T02:30:00Z",
        schema_commun: "v1 (specification-v1.md du 19/11/2026)",
        empreinte: "abc123",
        comptes: { projets_operationnels: 12, financements: 6 },
        changements: {},
        silver_runs: { dgcl: 4 },
      });

      await projet(ECOLE, "Rénovation de l'école", {
        numero_projet: null,
        nature_objet: "Projet",
        phase: "Opération",
        budget_previsionnel_ht: 200000,
        date_debut_prevue: "2026-03-01",
        porteur_siret: "21750001600019",
        porteur_siren: PARIS_SIREN,
        porteur_type_acteur: "Commune",
        collectivite_responsable_siren: PARIS_SIREN,
        implantation: ["COM-75056"],
        territoire_concerne: ["75056"],
        budget_base: "Coût du projet",
        // keys of fields the v2 does not serve (or serves to the State only) sit in the base
        origines: {
          phase: { provenance: "dgcl", origine: "Publié" },
          territoireConcerne: { provenance: "dgcl", origine: "Calculé" },
          budgetBase: { provenance: "dgcl", origine: "Publié" },
        },
      });
      await projet(STATION, "Station d'épuration", {
        ouverture: "public_sans_licence",
        porteur_siret: "21690123100011",
        collectivite_responsable_siren: LYON_SIREN,
        implantation: ["COM-69123"],
        nature_objet: "Projet",
      });
      await projet(CRTE, "Contrat CRTE", {
        ouverture: "interne",
        porteur_siren: BORDEAUX_SIREN, // SIREN-only publisher (DGCL): no SIRET
        collectivite_responsable_siren: BORDEAUX_SIREN,
        implantation: ["COM-33063"],
      });
      await projet(BLOQUE, "Projet bloqué", { ouverture: "bloque", implantation: ["COM-75056"] });
      await projet(INCONNUE, "Projet d'une ouverture future", {
        ouverture: "partenaires",
        implantation: ["COM-75056"],
      });
      await projet(SANS_OUVERTURE, "Projet sans ouverture", { ouverture: null, implantation: ["COM-75056"] });
      // as the ETL publishes a natural person (§7.3): neutral title, no identifier, the department only
      await projet(ARTISAN, "Aide à une personne physique", {
        porteur_categorie_juridique: "1000",
        porteur_protection: "Personne physique",
        implantation: ["DEP-75"],
      });
      await projet(TET, "Fiche TeT", { implantation: ["COM-75056"] });
      await projet(MIXTE, "Projet aux lignes mêlées", {
        porteur_siret: "21750001600019",
        porteur_siren: PARIS_SIREN,
        collectivite_responsable_siren: PARIS_SIREN,
        implantation: ["COM-75056"],
      });
      await projet(CORSE, "Projet en Corse", { implantation: ["COM-2A004"] });
      await projet(DOM, "Projet en Guadeloupe", { implantation: ["COM-97101"] });
      await projet(DEPARTEMENTAL, "Projet départemental", { implantation: ["DEP-33"] });

      await provenance("Projet opérationnel", ECOLE, "dgcl", "dgcl-1");
      // one trace per object here; the primary key of read_model.provenances allows several
      await provenance("Projet opérationnel", CORSE, "fonds-vert", "fv-1");
      await provenance("Projet opérationnel", DOM, "ademe", "ademe-1");
      await provenance("Projet opérationnel", DEPARTEMENTAL, "kohesio", "k-1");
      await provenance("Projet opérationnel", STATION, "agences-eau", "ae-1", "public_sans_licence");
      await provenance("Projet opérationnel", CRTE, "communs-crte", "crte-1", "interne");
      await provenance("Projet opérationnel", TET, "fiches-projets", "tet-1");
      await provenance("Projet opérationnel", ARTISAN, "dgcl", "dgcl-7");
      await provenance("Projet opérationnel", MIXTE, "dgcl", "dgcl-9");

      await financement(ECOLE_DETR, ECOLE, {
        financeur: "État (DGCL)",
        programme: "DETR",
        statut: "Obtenu",
        montant_attribue: 80000,
        date_decision: "2023-05-01",
        annee_programmation: 2022,
        motif_cloture: "Inéligible",
        rang_priorite: 2,
        assiette_eligible_ht: 100000,
        taux_aide: 0.8,
        reference_decision: "ARR-2026-1",
        beneficiaire_siren: PARIS_SIREN,
        beneficiaire_rna: "W751000001",
        beneficiaire_categorie_juridique: "7210",
        dispositif_code: "DETR-1",
        statut_source: "Accordé",
      });
      await financement(ECOLE_FV, ECOLE, {
        financeur: "État (ministère de la Transition écologique)",
        programme: "Fonds vert",
        statut: "Déposé",
        montant_demande: 50000,
        annee_programmation: 2024,
      });
      await financement(MIXTE_OUVERT, MIXTE, {
        financeur: "Union européenne",
        statut: "Obtenu",
        date_decision: "2024-02-01",
      });
      await financement(MIXTE_INTERNE, MIXTE, {
        financeur: "Interne",
        statut: "Envisagé",
        ouverture: "interne",
        montant_demande: 1,
      });
      await financement(ARTISAN_AIDE, ARTISAN, { financeur: "ADEME", statut: "Obtenu" });
      await financement(TET_AIDE, TET, { financeur: "Fonds TeT", statut: "Obtenu" });
      await provenance("Financement", ECOLE_DETR, "dgcl", "dgcl-1-detr");
      await provenance("Financement", ECOLE_FV, "fonds-vert", "fv-1-aide");

      await insert("classifications", {
        projet_operationnel_id: ECOLE,
        nomenclature: "Thématique",
        code: "Bâtiments publics",
        origine: "Publié",
        ouverture: "ouvert",
      });
      await insert("classifications", {
        projet_operationnel_id: ECOLE,
        nomenclature: "Site",
        code: "École",
        origine: "Publié",
        ouverture: "ouvert",
      });
      await insert("classifications", {
        projet_operationnel_id: MIXTE,
        nomenclature: "Thématique",
        code: "Eau",
        origine: "Publié",
        ouverture: "interne",
      });
      await insert("classifications", {
        projet_operationnel_id: null,
        fiche_action_id: uuid(900),
        nomenclature: "Thématique",
        code: "d'une fiche",
        ouverture: "ouvert",
      });
      await insert("localisations", {
        projet_operationnel_id: ECOLE,
        adresse: "1 rue de l'École",
        ban_id: "75056_1",
        latitude: 48.85,
        longitude: 2.35,
        rnb_id: "RNB-FICTIF-1",
        uai: "0750001A",
        origine: "Publié",
        ouverture: "ouvert",
      });
      await insert("participations", {
        projet_operationnel_id: ECOLE,
        programme: "PVD",
        millesime: 2024,
        origine: "Publié",
        ouverture: "ouvert",
      });
      for (const [id, ouverture] of [
        [uuid(800), "ouvert"],
        [uuid(801), "interne"], // target not open to a caller without scope
        [uuid(802), "ouvert"], // target traced in a restricted source
        [uuid(803), "bloque"],
      ]) {
        await insert("plans_transition", { id, nom: "plan", ouverture });
        await insert("liens_projets_plans", {
          projet_operationnel_id: ECOLE,
          plan_transition_id: id,
          statut_lien: "Confirmé",
          origine: "Publié",
          ouverture: "ouvert",
        });
      }
      for (const [id, ouverture] of [
        [uuid(850), "ouvert"],
        [uuid(851), "ouvert"], // target traced in a restricted source
        [uuid(852), "interne"],
      ]) {
        await insert("fiches_action", { id, nom: "fiche", ouverture });
        await insert("liens_projets_fiches", {
          projet_operationnel_id: ECOLE,
          fiche_action_id: id,
          statut_lien: "Confirmé",
          origine: "Publié",
          ouverture: "ouvert",
        });
      }
      await provenance("Plan de transition", uuid(802), "communs-pvd", "pvd-plan");
      await provenance("Fiche action", uuid(851), "fiches-projets", "tet-fiche");

      await db.insert(refRegions).values([
        { code: "11", nom: "Île-de-France" },
        { code: "75", nom: "Nouvelle-Aquitaine" },
        { code: "84", nom: "Auvergne-Rhône-Alpes" },
        { code: "94", nom: "Corse" },
        { code: "01", nom: "Guadeloupe" },
      ]);
      await db.insert(refDepartements).values([
        { code: "75", nom: "Paris", codeRegion: "11" },
        { code: "33", nom: "Gironde", codeRegion: "75" },
        { code: "69", nom: "Rhône", codeRegion: "84" },
        { code: "2A", nom: "Corse-du-Sud", codeRegion: "94" },
        { code: "971", nom: "Guadeloupe", codeRegion: "01" },
      ]);
      // other suites empty `services`: re-apply the migration rather than rely on the run order
      await db.execute(sql.raw(GRANT_TURGOT));

      service = fresh();
    });

    describe("pagination", () => {
      it("walks every visible project once, in id order, by cursor", async () => {
        const pages: number[] = [];
        const all = await walk(async (cursor) => {
          const page = await service.projets({ limit: 3, cursor }, SANS_SCOPE);
          pages.push(page.data.length);
          return page;
        });
        expect(ids(all)).toEqual(VISIBLES_SANS_SCOPE);
        expect(pages).toEqual([3, 3, 1]);
      });

      it("ends with a null cursor when the last page is exactly full", async () => {
        const page = await service.projets({ limit: VISIBLES_SANS_SCOPE.length }, SANS_SCOPE);
        expect(page.nextCursor).toBeNull();
        expect(page.data).toHaveLength(VISIBLES_SANS_SCOPE.length);
      });

      it("tells which publication a page was read from", async () => {
        const page = await lire({});
        expect(page.publication).toEqual({ publieLe: "2026-12-08T02:30:00.000Z", empreinte: "abc123" });
      });

      it("rejects a malformed cursor with a 400", async () => {
        await expect(lire({ cursor: "n'importe quoi" })).rejects.toBeInstanceOf(BadRequestException);
      });
    });

    describe("a project with its nested resources", () => {
      let ecole: ProjetV2Dto;
      beforeAll(async () => {
        ecole = (await lire({}, TURGOT)).data.find((p) => p.id === ECOLE)!;
      });

      it("serves the schema v1 fields in camelCase, with derived porteurSiren", () => {
        expect(ecole).toMatchObject({
          nom: "Rénovation de l'école",
          natureObjet: "Projet",
          phase: "Opération",
          budgetPrevisionnelHT: 200000,
          dateDebutPrevue: "2026-03-01",
          porteurSiret: "21750001600019",
          porteurSiren: PARIS_SIREN,
          porteurTypeActeur: "Commune",
          collectiviteResponsableSiren: PARIS_SIREN,
          implantation: ["COM-75056"],
          ouverture: "ouvert",
        });
        for (const champ of ["_source", "territoireConcerne", "identifiantsRnb", "identifiantsUai"]) {
          expect(ecole).not.toHaveProperty(champ);
        }
      });

      it("nests several financements, each with its own provenances", () => {
        expect(ecole.financements.map((f) => f.id)).toEqual([ECOLE_DETR, ECOLE_FV]);
        const [detr, fv] = ecole.financements;
        expect(detr).toMatchObject({
          financeur: "État (DGCL)",
          programme: "DETR",
          montantAttribue: 80000,
          dateDecision: "2023-05-01",
          beneficiaireSiren: PARIS_SIREN,
        });
        expect(detr.provenances.map((p) => p.idSource)).toEqual(["dgcl-1-detr"]);
        expect(fv).toMatchObject({ programme: "Fonds vert", montantDemande: 50000, dateDecision: null });
        expect(fv.provenances.map((p) => p.idSource)).toEqual(["fv-1-aide"]);
      });

      it("nests its provenance, several classifications, localisations, participations and links", () => {
        expect(ecole.provenances.map((p) => [p.provenance, p.idSource])).toEqual([["dgcl", "dgcl-1"]]);
        expect(ecole.provenances).toEqual([{ provenance: "dgcl", idSource: "dgcl-1", apport: "Projet" }]);
        expect(ecole.labels.map((c) => [c.nomenclature, c.code])).toEqual([
          ["Site", "École"],
          ["Thématique", "Bâtiments publics"],
        ]);
        expect(ecole.localisations).toEqual([
          expect.objectContaining({
            adresse: "1 rue de l'École",
            latitude: 48.85,
            rnbId: "RNB-FICTIF-1",
            uai: "0750001A",
          }),
        ]);
        expect(ecole.localisations[0]).not.toHaveProperty("communeInsee");
        expect(ecole.participations).toEqual([expect.objectContaining({ programme: "PVD", millesime: 2024 })]);
        expect(ecole.plans[0]).toMatchObject({ planTransitionId: uuid(800), statutLien: "Confirmé" });
        expect(ecole.fiches[0]).toMatchObject({ ficheActionId: uuid(850), statutLien: "Confirmé" });
      });

      it("never nests the classifications of a fiche, and leaves resources empty when there is none", async () => {
        const station = (await lire({})).data.find((p) => p.id === STATION)!;
        expect(station.financements).toEqual([]);
        expect(station.labels).toEqual([]);
        expect(station.plans).toEqual([]);
      });

      it("serves porteurProtection as published, null on a line that is not reduced", async () => {
        const tous = (await lire({})).data;
        expect(tous.find((p) => p.id === ARTISAN)!.porteurProtection).toBe("Personne physique");
        expect(tous.find((p) => p.id === ECOLE)!.porteurProtection).toBeNull();
      });

      it("serves neither beneficiaireRna nor beneficiaireCategorieJuridique", () => {
        for (const f of ecole.financements) {
          for (const champ of ["beneficiaireRna", "beneficiaireCategorieJuridique"]) {
            expect(f).not.toHaveProperty(champ);
          }
        }
      });

      it("serves dispositifCode for a financing that has one, null otherwise", () => {
        const detr = ecole.financements.find((f) => f.id === ECOLE_DETR)!;
        const fv = ecole.financements.find((f) => f.id === ECOLE_FV)!;
        expect(detr.dispositifCode).toBe("DETR-1");
        expect(fv.dispositifCode).toBeNull();
      });

      it("serves implantation as published, a department only", async () => {
        const dep = (await lire({})).data.find((p) => p.id === DEPARTEMENTAL)!;
        expect(dep.implantation).toEqual(["DEP-33"]);
      });
    });

    describe("filters", () => {
      it("departement: by the COM- and DEP- codes of implantation", async () => {
        expect(ids((await lire({ departement: "75" })).data)).toEqual([ECOLE, ARTISAN, MIXTE]);
        expect(ids((await lire({ departement: "33" })).data)).toEqual([DEPARTEMENTAL]);
        expect(ids((await lire({ departement: "2A" })).data)).toEqual([CORSE]);
        expect(ids((await lire({ departement: "971" })).data)).toEqual([DOM]);
      });

      it("departement: never by the seat of the porteur", async () => {
        // ECOLE's SIRET is Parisian, a project implanted elsewhere must not match through it
        await projet(uuid(20), "Siège à Paris, projet à Lyon", {
          porteur_siret: "21750001600019",
          implantation: ["COM-69123"],
        });
        try {
          expect(ids((await lire({ departement: "75" })).data)).not.toContain(uuid(20));
          expect(ids((await lire({ departement: "69" })).data)).toContain(uuid(20));
        } finally {
          await testDbService.database.execute(
            sql`DELETE FROM read_model.projets_operationnels WHERE id = ${uuid(20)}`,
          );
        }
      });

      it("region: by communes, departments and region codes of the implantation", async () => {
        expect(ids((await lire({ region: "11" })).data)).toEqual([ECOLE, ARTISAN, MIXTE]);
        expect(ids((await lire({ region: "75" })).data)).toEqual([DEPARTEMENTAL]);
        expect(ids((await lire({ region: "75" }, TURGOT)).data)).toEqual([CRTE, DEPARTEMENTAL]);
        expect(ids((await lire({ region: "94" })).data)).toEqual([CORSE]);
        expect(ids((await lire({ region: "01" })).data)).toEqual([DOM]);
      });

      it("porteurSiren and collectiviteResponsableSiren", async () => {
        expect(ids((await lire({ porteurSiren: PARIS_SIREN })).data)).toEqual([ECOLE, MIXTE]);
        expect(ids((await lire({ collectiviteResponsableSiren: PARIS_SIREN })).data)).toEqual([ECOLE, MIXTE]);
        expect(ids((await lire({ collectiviteResponsableSiren: LYON_SIREN })).data)).toEqual([STATION]);
        expect(ids((await lire({ porteurSiren: "123456789" })).data)).toEqual([]);
      });

      it("porteurSiren finds a project whose source publishes only the SIREN", async () => {
        expect(ids((await lire({ porteurSiren: BORDEAUX_SIREN }, TURGOT)).data)).toEqual([CRTE]);
        const crte = (await lire({}, TURGOT)).data.find((p) => p.id === CRTE)!;
        expect(crte).toMatchObject({ porteurSiret: null, porteurSiren: BORDEAUX_SIREN });
      });

      it("provenance: a project with several traces is served once, with all of them, found by any", async () => {
        const MULTI = uuid(21);
        await projet(MULTI, "Projet aux traces multiples", { implantation: ["COM-75056"] });
        await provenance("Projet opérationnel", MULTI, "source-multi", "m-2");
        await provenance("Projet opérationnel", MULTI, "dgcl", "z-1");
        await provenance("Projet opérationnel", MULTI, "dgcl", "a-1");
        try {
          const tous = await walk((cursor) => service.projets({ limit: 2, cursor }, SANS_SCOPE));
          expect(ids(tous).filter((id) => id === MULTI)).toHaveLength(1);
          expect(ids(tous)).toEqual([...VISIBLES_SANS_SCOPE, MULTI].sort());
          const multi = tous.find((p) => p.id === MULTI)!;
          expect(multi.provenances.map((p) => [p.provenance, p.idSource])).toEqual([
            ["dgcl", "a-1"],
            ["dgcl", "z-1"],
            ["source-multi", "m-2"],
          ]);
          expect(ids((await lire({ provenance: "source-multi" })).data)).toEqual([MULTI]);
          expect(ids((await lire({ provenance: "dgcl" })).data)).toContain(MULTI);
        } finally {
          await testDbService.database.execute(sql`DELETE FROM read_model.provenances WHERE objet_id = ${MULTI}`);
          await testDbService.database.execute(sql`DELETE FROM read_model.projets_operationnels WHERE id = ${MULTI}`);
        }
      });

      it("provenance: a project traced in that source", async () => {
        expect(ids((await lire({ provenance: "fonds-vert" })).data)).toEqual([CORSE]);
        expect(ids((await lire({ provenance: "dgcl" })).data)).toEqual([ECOLE, ARTISAN, MIXTE]);
      });

      it("financeur: a project with an aid of that financeur", async () => {
        expect(ids((await lire({ financeur: "Union européenne" })).data)).toEqual([MIXTE]);
        expect(ids((await lire({ financeur: "État (DGCL)" })).data)).toEqual([ECOLE]);
      });

      it("annee: year of the dateDecision, else anneeProgrammation, of an aid", async () => {
        expect(ids((await lire({ annee: 2023 })).data)).toEqual([ECOLE]); // DETR decided 2023 (programmation 2022 ignored)
        expect(ids((await lire({ annee: 2022 })).data)).toEqual([]);
        expect(ids((await lire({ annee: 2024 })).data)).toEqual([ECOLE, MIXTE]); // FV by programmation, EU by decision
      });

      it("financeur and annee apply to the same aid", async () => {
        expect(ids((await lire({ financeur: "État (DGCL)", annee: 2024 })).data)).toEqual([]);
        expect(ids((await lire({ financeur: "Union européenne", annee: 2024 })).data)).toEqual([MIXTE]);
      });

      it("typeActeur and natureObjet", async () => {
        expect(ids((await lire({ typeActeur: "Commune" })).data)).toEqual([ECOLE]);
        expect(ids((await lire({ natureObjet: "Projet" })).data)).toEqual([ECOLE, STATION]);
      });

      it("combines filters with a logical and", async () => {
        expect(ids((await lire({ departement: "75", natureObjet: "Projet" })).data)).toEqual([ECOLE]);
        expect(ids((await lire({ departement: "69", natureObjet: "Projet" })).data)).toEqual([STATION]);
      });

      it("filters before paginating", async () => {
        const all = await walk((cursor) => service.projets({ limit: 1, departement: "75", cursor }, SANS_SCOPE));
        expect(ids(all)).toEqual([ECOLE, ARTISAN, MIXTE]);
      });
    });

    describe("access by line (ouverture)", () => {
      it("serves a caller without scope the open and public lines only", async () => {
        expect(ids((await lire({})).data)).toEqual(VISIBLES_SANS_SCOPE);
      });

      it("serves a holder of interne_etat the interne lines too", async () => {
        expect(ids((await lire({}, TURGOT)).data)).toEqual(VISIBLES_INTERNE);
      });

      it("never serves a blocked line, an unknown value or a null, to anybody", async () => {
        for (const caller of [SANS_SCOPE, TURGOT]) {
          const served = ids((await lire({}, caller)).data);
          for (const exclu of [BLOQUE, INCONNUE, SANS_OUVERTURE]) expect(served).not.toContain(exclu);
        }
      });

      it("hides the nested lines the caller may not see, on an otherwise visible project", async () => {
        const sans = (await lire({})).data.find((p) => p.id === MIXTE)!;
        expect(sans.financements.map((f) => f.id)).toEqual([MIXTE_OUVERT]);
        expect(sans.labels).toEqual([]);

        const avec = (await lire({}, TURGOT)).data.find((p) => p.id === MIXTE)!;
        expect(avec.financements.map((f) => f.id)).toEqual([MIXTE_OUVERT, MIXTE_INTERNE]);
        expect(avec.labels.map((c) => c.code)).toEqual(["Eau"]);
      });

      it("does not let a filter reveal a line the caller may not see", async () => {
        expect(ids((await lire({ financeur: "Interne" })).data)).toEqual([]);
        expect(ids((await lire({ financeur: "Interne" }, TURGOT)).data)).toEqual([MIXTE]);
      });

      it("excludes a project traced in a source restricted by the doctrine", async () => {
        expect(ids((await lire({}, TURGOT)).data)).not.toContain(TET);
        expect(ids((await lire({ provenance: "fiches-projets" }, TURGOT)).data)).toEqual([]);
      });

      it("hides an aid traced in a restricted source, on a visible project", async () => {
        await provenance("Financement", MIXTE_OUVERT, "communs-pvd", "pvd-1");
        try {
          const mixte = (await lire({}, TURGOT)).data.find((p) => p.id === MIXTE)!;
          expect(mixte.financements.map((f) => f.id)).toEqual([MIXTE_INTERNE]);
        } finally {
          await testDbService.database.execute(sql`DELETE FROM read_model.provenances WHERE id_source = 'pvd-1'`);
        }
      });
    });

    describe("links to plans and fiches", () => {
      const liens = async (caller: string) => {
        const ecole = (await lire({}, caller)).data.find((p) => p.id === ECOLE)!;
        return [ecole.plans.map((l) => l.planTransitionId), ecole.fiches.map((l) => l.ficheActionId)];
      };

      it("serves only the links whose target the caller may see", async () => {
        await expect(liens(SANS_SCOPE)).resolves.toEqual([[uuid(800)], [uuid(850)]]);
      });

      it("serves an interne target to a holder of interne_etat, never a blocked or restricted one", async () => {
        await expect(liens(TURGOT)).resolves.toEqual([
          [uuid(800), uuid(801)],
          [uuid(850), uuid(852)],
        ]);
      });
    });

    describe("consistent read of a publication", () => {
      const republier = (empreinte: string) =>
        testDbService.database.execute(sql`UPDATE read_model._publication SET empreinte = ${empreinte}`);
      const empreinteInitiale = "abc123";

      afterEach(() => republier(empreinteInitiale));

      // simulates the ETL swap while a page is being read: the publication changes during hydration
      const bascule = (fois: number) => {
        const original = (service as unknown as { hydrate: (...a: unknown[]) => Promise<unknown> }).hydrate.bind(
          service,
        );
        let restantes = fois;
        return jest
          .spyOn(service as unknown as { hydrate: (...a: unknown[]) => Promise<unknown> }, "hydrate")
          .mockImplementation(async (...args: unknown[]) => {
            if (restantes-- > 0) await republier(`nouvelle-${restantes}`);
            return original(...args);
          });
      };

      it("rereads the page once when the read-model is republished during it", async () => {
        const spy = bascule(1);
        try {
          const page = await lire({});
          expect(page.publication.empreinte).toBe("nouvelle-0");
          expect(ids(page.data)).toEqual(VISIBLES_SANS_SCOPE);
          expect(spy).toHaveBeenCalledTimes(2);
        } finally {
          spy.mockRestore();
        }
      });

      it("answers 503 when it is republished again during the second read", async () => {
        const spy = bascule(2);
        try {
          await expect(lire({})).rejects.toBeInstanceOf(ServiceUnavailableException);
        } finally {
          spy.mockRestore();
        }
      });
    });

    describe("access by field (State services only)", () => {
      it("hides the instruction block from a caller who is not a State service", async () => {
        const ecole = (await lire({})).data.find((p) => p.id === ECOLE)!;
        expect(ecole).not.toHaveProperty("instruction");
        expect(ecole).not.toHaveProperty("budgetBase");
        expect(ecole.origines).toEqual({ phase: { provenance: "dgcl", origine: "Publié" } });
        for (const cle of ["budgetBase", "maitreOuvrageDelegueSiret", "territoireConcerne"]) {
          expect(ecole.origines).not.toHaveProperty(cle);
        }
        for (const f of ecole.financements) {
          expect(f).not.toHaveProperty("instruction");
          for (const champ of ["motifCloture", "rangPriorite", "assietteEligibleHT", "tauxAide", "referenceDecision"]) {
            expect(f).not.toHaveProperty(champ);
          }
        }
        expect(ecole.financements[0].montantAttribue).toBe(80000);
      });

      it("serves the instruction block to a holder of interne_etat", async () => {
        const ecole = (await lire({}, TURGOT)).data.find((p) => p.id === ECOLE)!;
        expect(ecole).not.toHaveProperty("budgetBase");
        expect(ecole.instruction?.budgetBase).toBe("Coût du projet");
        // the key of a field reserved to the State is served to the State only; `territoireConcerne` never
        expect(ecole.origines).toEqual({
          phase: { provenance: "dgcl", origine: "Publié" },
          budgetBase: { provenance: "dgcl", origine: "Publié" },
        });
        expect(ecole.financements[0]).not.toHaveProperty("motifCloture");
        expect(ecole.financements[0].instruction).toEqual({
          payeur: null,
          motifCloture: "Inéligible",
          motifClotureConfiance: null,
          etatEngagement: null,
          assietteEligibleHT: 100000,
          tauxAide: 0.8,
          referenceDecision: "ARR-2026-1",
          referenceAutre: null,
          rangPriorite: 2,
        });
      });
    });

    describe("one project", () => {
      it("returns it with its nested resources", async () => {
        const ecole = await service.projet(ECOLE, SANS_SCOPE);
        expect(ecole.id).toBe(ECOLE);
        expect(ecole.financements).toHaveLength(2);
        expect(ecole.provenances).toHaveLength(1);
      });

      it("serves the instruction block to State services only", async () => {
        const ouvert = await service.projet(ECOLE, SANS_SCOPE);
        expect(ouvert).not.toHaveProperty("instruction");
        for (const f of ouvert.financements) expect(f).not.toHaveProperty("instruction");
        const etat = await service.projet(ECOLE, TURGOT);
        expect(etat.instruction).toEqual({ budgetBase: "Coût du projet", maitreOuvrageDelegueSiret: null });
        expect(etat.financements.find((f) => f.id === ECOLE_DETR)?.instruction?.referenceDecision).toBe("ARR-2026-1");
      });

      it("answers 404 for an unknown project and for one the caller may not see", async () => {
        await expect(service.projet(uuid(999), SANS_SCOPE)).rejects.toBeInstanceOf(NotFoundException);
        await expect(service.projet(CRTE, SANS_SCOPE)).rejects.toBeInstanceOf(NotFoundException);
        await expect(service.projet(BLOQUE, TURGOT)).rejects.toBeInstanceOf(NotFoundException);
        await expect(service.projet(TET, TURGOT)).rejects.toBeInstanceOf(NotFoundException);
        await expect(service.projet(CRTE, TURGOT)).resolves.toMatchObject({ id: CRTE });
      });

      it("answers 400 for a malformed id", async () => {
        await expect(service.projet("pas-un-uuid", SANS_SCOPE)).rejects.toBeInstanceOf(BadRequestException);
      });
    });

    describe("publication", () => {
      it("serves the last publication, with the row counts to State services only", async () => {
        await expect(service.publication(TURGOT)).resolves.toEqual({
          publieLe: "2026-12-08T02:30:00.000Z",
          schemaCommun: "v1 (specification-v1.md du 19/11/2026)",
          empreinte: "abc123",
          comptes: { projets_operationnels: 12, financements: 6 },
        });
        await expect(service.publication(SANS_SCOPE)).resolves.toMatchObject({ empreinte: "abc123", comptes: null });
      });
    });

    describe("export profiles", () => {
      it("opendata serves the `ouvert` lines only, at project and nested level", async () => {
        const all = await walk((cursor) => service.projetsExport("opendata", { limit: 2, cursor }));
        expect(ids(all)).toEqual(OPENDATA);
        const lignes = all.flatMap((p) => [p, ...p.financements, ...p.labels]);
        expect(lignes.length).toBeGreaterThan(OPENDATA.length);
        for (const ligne of lignes) expect(ligne.ouverture).toBe("ouvert");
        for (const p of all) {
          expect(p).not.toHaveProperty("instruction");
          for (const f of p.financements) expect(f).not.toHaveProperty("instruction");
        }
      });

      it("interne_etat serves exactly what the API serves a holder of the scope", async () => {
        const exportee = await walk((cursor) => service.projetsExport("interne_etat", { limit: 2, cursor }));
        const api = await walk((cursor) => service.projets({ limit: 3, cursor }, TURGOT));
        expect(exportee).toEqual(api);
      });

      it("picks the profile from the scopes of the caller", async () => {
        await expect(service.profilExport(TURGOT)).resolves.toBe("interne_etat");
        await expect(service.profilExport(SANS_SCOPE)).resolves.toBe("opendata");
      });
    });
  });
});
