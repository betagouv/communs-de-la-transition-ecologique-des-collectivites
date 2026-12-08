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
import { ConsultationV2Service } from "./v2/consultation-v2.service";

@Module({
  imports: [DatabaseModule],
  controllers: [ConsultationController, ConsultationExportController, ConsultationV2Controller],
  providers: [
    ConsultationService,
    ConsultationExportService,
    ConsultationV2Service,
    {
      provide: EXPORT_STORE,
      useFactory: (config: ConfigService) => exportStoreFromEnv((key) => config.get<string>(key)),
      inject: [ConfigService],
    },
  ],
})
export class ConsultationModule {}
