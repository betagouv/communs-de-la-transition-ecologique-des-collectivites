// Export of the read-model served by consultation/v2 to the Cellar bucket (exports/v2/ folder),
// one file per profile.
//
// Usage:
//   node dist/scripts/export-consultation-v2/export-consultation-v2.js --scheduled
//                                    nightly run from cron.json, a no-op unless
//                                    CONSULTATION_V2_ENABLED=true and CONSULTATION_V2_EXPORT_ENABLED=true
//   node dist/scripts/export-consultation-v2/export-consultation-v2.js [--force]
//                                    manual run (needs CONSULTATION_V2_ENABLED=true); --force publishes an export that lost more
//                                    than half of its projects (after checking why)

import "dotenv/config";

import * as Sentry from "@sentry/node";
import { NestFactory } from "@nestjs/core";
import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { join } from "path";
import { currentEnv } from "@/shared/utils/currentEnv";
import { DatabaseService } from "@database/database.service";
import { CustomLogger } from "@logging/logger.service";
import { ConsultationV2Service } from "@/consultation/v2/consultation-v2.service";
import { ConsultationV2ExportGenerator } from "@/consultation/v2/export/consultation-v2-export.generator";
import { ConsultationV2Connection } from "@/consultation/v2/consultation-v2.connection";
import { ConsultationV2ExportJob, exportV2SkipReason } from "@/consultation/v2/export/consultation-v2-export.job";
import { exportStoreFromEnv } from "@/consultation/export/s3-export-store";

@Module({
  imports: [
    ConfigModule.forRoot({
      envFilePath: join(__dirname, `../../.env.${currentEnv}`),
    }),
  ],
  providers: [DatabaseService, CustomLogger, ConsultationV2Connection, ConsultationV2Service],
})
class ExportConsultationV2Module {}

async function main() {
  const skipped = exportV2SkipReason(process.argv, process.env);
  if (skipped) {
    console.log(skipped);
    return;
  }
  const store = exportStoreFromEnv((key) => process.env[key]);
  if (!store) {
    console.error("Cellar is not configured (CELLAR_ADDON_* and CELLAR_EXPORT_BUCKET)");
    process.exit(1);
  }

  Sentry.init({ dsn: process.env.SENTRY_DSN, environment: process.env.SCALINGO_ENV });
  const app = await NestFactory.createApplicationContext(ExportConsultationV2Module);
  let failed = false;

  try {
    const job = new ConsultationV2ExportJob(
      new ConsultationV2ExportGenerator(app.get(ConsultationV2Service), store),
      process.env.CONSULTATION_EXPORT_MATTERMOST_WEBHOOK ?? process.env.TC_IMPORT_MATTERMOST_WEBHOOK,
      app.get(CustomLogger),
    );
    const manifest = await job.run({ force: process.argv.includes("--force") });
    console.log(JSON.stringify(manifest, null, 2));
  } catch (error) {
    console.error("Export failed:", error);
    failed = true;
  } finally {
    await app.close();
    await Sentry.flush(5000);
  }
  if (failed) process.exit(1);
}

void main();
