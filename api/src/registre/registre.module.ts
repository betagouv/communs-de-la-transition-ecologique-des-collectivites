import { Module } from "@nestjs/common";
import { ProjetsOperationnelsController } from "./projets-operationnels.controller";
import { ProjetsOperationnelsService } from "./projets-operationnels.service";

@Module({
  controllers: [ProjetsOperationnelsController],
  providers: [ProjetsOperationnelsService],
})
export class RegistreModule {}
