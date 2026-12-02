import { Module } from "@nestjs/common";
import { DatabaseModule } from "@database/database.module";
import { ProjetsOperationnelsController } from "./projets-operationnels.controller";
import { ProjetsOperationnelsService } from "./projets-operationnels.service";

@Module({
  imports: [DatabaseModule],
  controllers: [ProjetsOperationnelsController],
  providers: [ProjetsOperationnelsService],
})
export class RegistreModule {}
