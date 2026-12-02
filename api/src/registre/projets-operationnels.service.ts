import { randomInt } from "crypto";
import { Injectable, UnauthorizedException } from "@nestjs/common";
import { eq } from "drizzle-orm";
import { DatabaseService } from "@database/database.service";
import { registreApiClients, registreImmatriculations } from "@database/registre-schema";
import { hashApiKey } from "@/auth/api-keys.service";
import { ImmatriculerProjetOperationnelResponse } from "./dto/immatriculer-projet-operationnel.dto";

@Injectable()
export class ProjetsOperationnelsService {
  constructor(private readonly dbService: DatabaseService) {}

  async immatriculer(apiKey: string): Promise<ImmatriculerProjetOperationnelResponse> {
    const [apiClient] = await this.dbService.database
      .select({ id: registreApiClients.id })
      .from(registreApiClients)
      .where(eq(registreApiClients.apiKeyHash, hashApiKey(apiKey)))
      .limit(1);
    if (!apiClient) {
      throw new UnauthorizedException("No registre API client matches this API key");
    }

    const numero = generateNumero();
    await this.dbService.database.insert(registreImmatriculations).values({
      numero,
      apiClientId: apiClient.id,
    });
    return { numero };
  }
}

// Crockford base32: digits and uppercase letters without I, L, O and U, to avoid misreadings.
const CROCKFORD_BASE32_ALPHABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";

function generateNumero(): string {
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
