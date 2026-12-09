// Nightly run of the v2 export, by the Scalingo Scheduler in a one-off container (see cron.json at
// the repository root): Sentry cron monitor, Mattermost message on failure only.
import * as Sentry from "@sentry/node";
import type { CustomLogger } from "@logging/logger.service";
import { notifyMattermost } from "@/shared/utils/notify-mattermost";
import { ExportRefusedError } from "../../export/consultation-export.generator";
import { ConsultationV2ExportGenerator } from "./consultation-v2-export.generator";
import type { ExportManifestV2 } from "./export-v2-store";

export const CONSULTATION_V2_EXPORT_MONITOR_SLUG = "consultation-v2-export";
// Must match the command in cron.json: every day at 04:00 UTC, an hour after the v1 export.
export const CONSULTATION_V2_EXPORT_CRON = "0 4 * * *";

/**
 * Why a run does nothing, null when it must go on. The v2 as a whole must be on; the scheduled run
 * also needs its own switch, which is for production only (it writes to the Cellar bucket).
 */
export function exportV2SkipReason(argv: readonly string[], env: Record<string, string | undefined>): string | null {
  if (env.CONSULTATION_V2_ENABLED !== "true") {
    return `Consultation v2 disabled (CONSULTATION_V2_ENABLED=${env.CONSULTATION_V2_ENABLED})`;
  }
  if (argv.includes("--scheduled") && env.CONSULTATION_V2_EXPORT_ENABLED !== "true") {
    return `Consultation v2 export disabled (CONSULTATION_V2_EXPORT_ENABLED=${env.CONSULTATION_V2_EXPORT_ENABLED})`;
  }
  return null;
}

export class ConsultationV2ExportJob {
  constructor(
    private readonly generator: ConsultationV2ExportGenerator,
    private readonly webhookUrl: string | undefined,
    private readonly logger: Pick<CustomLogger, "log" | "error" | "warn">,
  ) {}

  async run(options: { force?: boolean } = {}): Promise<ExportManifestV2> {
    const checkInId = Sentry.captureCheckIn(
      { monitorSlug: CONSULTATION_V2_EXPORT_MONITOR_SLUG, status: "in_progress" },
      {
        schedule: { type: "crontab", value: CONSULTATION_V2_EXPORT_CRON },
        checkinMargin: 10,
        maxRuntime: 120,
        timezone: "UTC",
      },
    );
    const startTime = Date.now();

    try {
      const manifest = await this.generator.generate(options);
      const duration = ((Date.now() - startTime) / 1000).toFixed(1);
      this.logger.log(`Consultation v2 export complete in ${duration}s`, { manifest });
      Sentry.captureCheckIn({ checkInId, monitorSlug: CONSULTATION_V2_EXPORT_MONITOR_SLUG, status: "ok" });
      return manifest;
    } catch (error) {
      const duration = ((Date.now() - startTime) / 1000).toFixed(1);
      const message = error instanceof Error ? error.message : "Unknown error";
      this.logger.error("Consultation v2 export failed", {
        error: { message, stack: error instanceof Error ? error.stack : undefined },
      });
      Sentry.captureCheckIn({ checkInId, monitorSlug: CONSULTATION_V2_EXPORT_MONITOR_SLUG, status: "error" });
      Sentry.captureException(error);

      await notifyMattermost(
        this.webhookUrl,
        error instanceof ExportRefusedError
          ? `:warning: **Export de la consultation v2 refusé** (${duration}s), export précédent conservé.\n` +
              `Raisons : ${error.problems.join(", ")}`
          : `:x: **Export de la consultation v2 échoué** (${duration}s), export précédent conservé.\nErreur : ${message}`,
        this.logger,
      );
      throw error;
    }
  }
}
