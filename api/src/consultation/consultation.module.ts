import { Module } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { DatabaseModule } from "@database/database.module";
import { ConsultationController } from "./consultation.controller";
import { ConsultationService } from "./consultation.service";
import { ConsultationExportController } from "./export/consultation-export.controller";
import { ConsultationExportService } from "./export/consultation-export.service";
import { EXPORT_STORE } from "./export/export-store";
import { exportStoreFromEnv } from "./export/s3-export-store";
import { ConsultationV2Controller } from "./v2/consultation-v2.controller";
import { ConsultationV2Connection } from "./v2/consultation-v2.connection";
import { ConsultationV2Service } from "./v2/consultation-v2.service";
import { ConsultationV2ExportController } from "./v2/export/consultation-v2-export.controller";
import { ConsultationV2ExportService } from "./v2/export/consultation-v2-export.service";

@Module({
  imports: [DatabaseModule],
  controllers: [
    ConsultationController,
    ConsultationExportController,
    ConsultationV2Controller,
    ConsultationV2ExportController,
  ],
  providers: [
    ConsultationService,
    ConsultationExportService,
    ConsultationV2Connection,
    ConsultationV2Service,
    ConsultationV2ExportService,
    {
      provide: EXPORT_STORE,
      useFactory: (config: ConfigService) => exportStoreFromEnv((key) => config.get<string>(key)),
      inject: [ConfigService],
    },
  ],
})
export class ConsultationModule {}
