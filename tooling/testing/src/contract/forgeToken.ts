import { decodeJwt, generateKeyPair, SignJWT } from "jose";
import type { ContractService } from "./interfaces/ContractService.ts";

/** Lifetime of a forged token, in seconds. */
const LIFETIME_SECONDS = 300;

/**
 * A JWT the service must refuse: signed with a key it never published.
 * It carries the claims of a token the service accepts when the service
 * offers one (`validToken`), so only the signature is wrong; otherwise
 * plausible claims of its own.
 */
export async function forgeToken(service: ContractService): Promise<string> {
  const { privateKey } = await generateKeyPair("RS256");
  const now = Math.floor(Date.now() / 1000);
  const claims =
    service.validToken === undefined
      ? {
          iss: "https://forged.invalid/",
          sub: "usr_contract",
          tenantId: "tnt_contract",
          client_id: "platform",
          jti: "jti_contract",
          iat: now,
          exp: now + LIFETIME_SECONDS,
        }
      : decodeJwt(await service.validToken());
  return new SignJWT(claims)
    .setProtectedHeader({ alg: "RS256", typ: "at+jwt", kid: "contract-forged" })
    .sign(privateKey);
}
