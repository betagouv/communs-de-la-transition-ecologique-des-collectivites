/* eslint-disable @typescript-eslint/unbound-method */
import type { CustomLogger } from "@logging/logger.service";
import { ExportRefusedError } from "../../export/consultation-export.generator";
import { ConsultationV2ExportGenerator } from "./consultation-v2-export.generator";
import { CONSULTATION_V2_EXPORT_CRON, ConsultationV2ExportJob, exportV2SkipReason } from "./consultation-v2-export.job";
import type { ExportManifestV2 } from "./export-v2-store";

describe("ConsultationV2ExportJob", () => {
  const manifest = {
    generatedAt: "2026-12-08T04:12:00.000Z",
    publication: { publieLe: "2026-12-08T02:30:00.000Z", empreinte: "abc" },
    profils: {
      interne_etat: { fichier: "v2/projets-interne_etat.ndjson.gz", nbProjets: 900, octets: 1000, sha256: "a" },
      opendata: { fichier: "v2/projets-opendata.ndjson.gz", nbProjets: 700, octets: 800, sha256: "b" },
    },
  } satisfies ExportManifestV2;
  const originalFetch = global.fetch;
  let generator: { generate: jest.Mock };
  let logger: jest.Mocked<CustomLogger>;
  let fetchMock: jest.Mock;
  let job: ConsultationV2ExportJob;

  const postedTexts = () =>
    fetchMock.mock.calls.map(([, init]) => (JSON.parse((init as RequestInit).body as string) as { text: string }).text);

  beforeEach(() => {
    generator = { generate: jest.fn().mockResolvedValue(manifest) };
    logger = { log: jest.fn(), error: jest.fn(), warn: jest.fn() } as unknown as jest.Mocked<CustomLogger>;
    fetchMock = jest.fn().mockResolvedValue({ ok: true });
    global.fetch = fetchMock;
    job = new ConsultationV2ExportJob(
      generator as unknown as ConsultationV2ExportGenerator,
      "https://mattermost.test/hooks/x",
      logger,
    );
  });

  afterEach(() => {
    global.fetch = originalFetch;
  });

  it("generates the export and stays silent on Mattermost when it succeeds", async () => {
    await expect(job.run({ force: true })).resolves.toEqual(manifest);
    expect(generator.generate).toHaveBeenCalledWith({ force: true });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("reports a refusal, the previous export being kept", async () => {
    generator.generate.mockRejectedValueOnce(new ExportRefusedError(["opendata: aucun projet"]));

    await expect(job.run()).rejects.toBeInstanceOf(ExportRefusedError);

    const [text] = postedTexts();
    expect(text).toContain("Export de la consultation v2 refusé");
    expect(text).toContain("opendata: aucun projet");
  });

  it("reports a failure and rethrows it", async () => {
    generator.generate.mockRejectedValueOnce(new Error("Cellar unreachable"));

    await expect(job.run()).rejects.toThrow("Cellar unreachable");

    expect(logger.error).toHaveBeenCalledWith("Consultation v2 export failed", expect.any(Object));
    expect(postedTexts()[0]).toContain("Cellar unreachable");
  });
});

describe("exportV2SkipReason", () => {
  it("does nothing unless the v2 is enabled, scheduled or manual", () => {
    expect(exportV2SkipReason(["--scheduled"], { CONSULTATION_V2_EXPORT_ENABLED: "true" })).toMatch(
      /CONSULTATION_V2_ENABLED/,
    );
    expect(exportV2SkipReason([], { CONSULTATION_V2_ENABLED: "false" })).toMatch(/CONSULTATION_V2_ENABLED/);
  });

  it("needs the export switch too for the scheduled run only", () => {
    const env = { CONSULTATION_V2_ENABLED: "true" };
    expect(exportV2SkipReason(["--scheduled"], env)).toMatch(/CONSULTATION_V2_EXPORT_ENABLED/);
    expect(exportV2SkipReason([], env)).toBeNull();
    expect(exportV2SkipReason(["--scheduled"], { ...env, CONSULTATION_V2_EXPORT_ENABLED: "true" })).toBeNull();
  });
});

describe("cron.json", () => {
  it("schedules the v2 export at the time the Sentry monitor expects, after the v1 export", () => {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { jobs } = require("../../../../../cron.json") as { jobs: { command: string }[] };
    const command = jobs.map((j) => j.command).find((c) => c.includes("export-consultation-v2.js --scheduled"));
    expect(command?.startsWith(`${CONSULTATION_V2_EXPORT_CRON} `)).toBe(true);
  });
});
