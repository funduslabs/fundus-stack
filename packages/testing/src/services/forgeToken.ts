import { decodeJwt, generateKeyPair, SignJWT } from "jose";
import type { IContractService } from "../interfaces/IContractService.ts";

/** Lifetime of a forged token, in seconds. */
const LIFETIME_SECONDS = 300;

/**
 * A JWT the service must refuse: signed with a key it never published.
 * It carries the claims of a token the service accepts when the service
 * offers one (`validToken`), so only the signature is wrong; otherwise
 * plausible claims of its own.
 *
 * @param service - The service under test, whose `validToken` supplies the claims to copy.
 * @returns The forged JWT, valid for 300 seconds.
 */
export async function forgeToken(service: IContractService): Promise<string> {
  const { privateKey } = await generateKeyPair("RS256");
  const now = Math.floor(Date.now() / 1000);
  const claims =
    service.validToken === undefined
      ? {
          iss: "https://forged.invalid/",
          sub: "01900000-0000-7636-8f6e-747261637400",
          tenantId: "01900000-0020-7636-8f6e-747261637400",
          client_id: "platform",
          jti: "01900000-001a-7636-8f6e-747261637400",
          iat: now,
          exp: now + LIFETIME_SECONDS,
        }
      : decodeJwt(await service.validToken());
  return new SignJWT(claims)
    .setProtectedHeader({ alg: "RS256", typ: "at+jwt", kid: "contract-forged" })
    .sign(privateKey);
}
