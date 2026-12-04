import { randomInt } from "crypto";
import { Injectable, NotFoundException, UnauthorizedException } from "@nestjs/common";
import { and, desc, eq, inArray } from "drizzle-orm";
import { DatabaseService } from "@database/database.service";
import { registreApiClients, registreImmatriculations, registreProjectUpdates } from "@database/registre-schema";
import { hashApiKey } from "@/auth/api-keys.service";
import {
  ImmatriculerProjetOperationnelRequest,
  ImmatriculerProjetOperationnelResponse,
} from "./dto/immatriculer-projet-operationnel.dto";
import { ProjetOperationnelResponse } from "./dto/projet-operationnel.dto";

@Injectable()
export class ProjetsOperationnelsService {
  constructor(private readonly dbService: DatabaseService) {}

  async immatriculer(
    apiKey: string,
    request: ImmatriculerProjetOperationnelRequest,
  ): Promise<ImmatriculerProjetOperationnelResponse> {
    const [apiClient] = await this.dbService.database
      .select({ id: registreApiClients.id, nom: registreApiClients.nom })
      .from(registreApiClients)
      .where(eq(registreApiClients.apiKeyHash, hashApiKey(apiKey)))
      .limit(1);
    if (!apiClient) {
      throw new UnauthorizedException("No registre API client matches this API key");
    }

    const numero = generateNumero();

    return this.dbService.database.transaction(async (tx) => {
      await tx.insert(registreImmatriculations).values({
        numero,
        apiClientId: apiClient.id,
        source: apiClient.nom,
      });

      // One update per field sent: `field` is the name of the param, `value` its value as text.
      // `nom` is required, so there is always at least one update to insert.
      await tx.insert(registreProjectUpdates).values(
        projetFields
          .map((field) => [field, request[field]] as const)
          .filter(([, value]) => value !== undefined && value !== null)
          .map(([field, value]) => ({
            projectNumero: numero,
            apiClientId: apiClient.id,
            field,
            value: String(value),
          })),
      );

      return { numero };
    });
  }

  async findOne(numero: string): Promise<ProjetOperationnelResponse> {
    const [immatriculation] = await this.dbService.database
      .select({ id: registreImmatriculations.id })
      .from(registreImmatriculations)
      .where(eq(registreImmatriculations.numero, numero))
      .limit(1);
    if (!immatriculation) {
      throw new NotFoundException(`Aucun projet opérationnel immatriculé sous le numéro ${numero}`);
    }

    // Most recent update of each field.
    const latestUpdates = await this.dbService.database
      .selectDistinctOn([registreProjectUpdates.field], {
        field: registreProjectUpdates.field,
        value: registreProjectUpdates.value,
      })
      .from(registreProjectUpdates)
      .where(and(eq(registreProjectUpdates.projectNumero, numero), inArray(registreProjectUpdates.field, projetFields)))
      .orderBy(registreProjectUpdates.field, desc(registreProjectUpdates.createdAt));

    const values = new Map(latestUpdates.map(({ field, value }) => [field, value]));
    const budget = values.get("budgetPrevisionnelHT");
    return {
      nom: values.get("nom")!,
      description: values.get("description") ?? null,
      budgetPrevisionnelHT: budget !== undefined ? Number(budget) : null,
    };
  }
}

// Names of the request params, also used as the `field` of the project updates.
const projetRequiredFields: (keyof ImmatriculerProjetOperationnelRequest)[] = ["nom"];
const projetOptionalFields: (keyof ImmatriculerProjetOperationnelRequest)[] = ["description", "budgetPrevisionnelHT"];
const projetFields = projetRequiredFields.concat(projetOptionalFields);

// Crockford base32: digits and uppercase letters without I, L, O and U, to avoid misreadings.
const CROCKFORD_BASE32_ALPHABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";

export function generateNumero(): string {
  // randomInt draws uniformly from a cryptographically secure source.
  const firstNineChars = Array.from({ length: 9 }, () => CROCKFORD_BASE32_ALPHABET[randomInt(32)]).join("");
  return firstNineChars + checkSymbol(firstNineChars);
}

// Check symbol computed with the Luhn mod 32 algorithm, so it stays within the Crockford base32
// alphabet. It catches any single mistyped character, and any swap of two adjacent characters
// except "0" with "Z".
export function checkSymbol(numero: string): string {
  const base = CROCKFORD_BASE32_ALPHABET.length;
  // Starting from the rightmost character, every other value is doubled and its two base-32
  // digits are added together.
  const sum = [...numero].reverse().reduce((acc, char, i) => {
    const value = CROCKFORD_BASE32_ALPHABET.indexOf(char) * (i % 2 === 0 ? 2 : 1);
    return acc + Math.floor(value / base) + (value % base);
  }, 0);
  return CROCKFORD_BASE32_ALPHABET[(base - (sum % base)) % base];
}
