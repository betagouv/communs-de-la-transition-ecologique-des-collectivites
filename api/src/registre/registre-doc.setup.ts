import { INestApplication } from "@nestjs/common";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import { RegistreModule } from "./registre.module";

export function setupRegistreDoc(app: INestApplication) {
  const config = new DocumentBuilder()
    .setTitle("API Registre")
    .setDescription(
      "API d'immatriculation des projets des collectivités. Cette première version est une maquette pour le développement en interne.",
    )
    .addBearerAuth()
    .setVersion("0.1")
    .build();

  const documentFactory = () =>
    SwaggerModule.createDocument(app, config, {
      include: [RegistreModule],
    });

  SwaggerModule.setup("api/registre", app, documentFactory, {
    jsonDocumentUrl: "/api/registre/openapi.json",
    customSiteTitle: "API Registre - Documentation",
  });
}
