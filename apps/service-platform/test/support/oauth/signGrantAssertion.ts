import { interpolate } from "@fundusstack/testing-sdk/steps";
import { randomUUID } from "node:crypto";
import { importJWK, SignJWT } from "jose";
import type { GrantAssertionFixture } from "../interfaces/GrantAssertionFixture.ts";
import type { PlatformWorld } from "../interfaces/PlatformWorld.ts";
import { requireTenant } from "../requireTenant.ts";
import { testServiceKey } from "../service/testServiceKey.ts";

/**
 * Signs the assertion of a jwt-bearer grant (RFC 7523) with the test key of
 * the service: `iss` the service, `sub` the user, `tenantId` and `aud` of
 * the tenant, valid 60 seconds, a fresh `jti`; or with one claim replaced.
 */
export async function signGrantAssertion(
  world: PlatformWorld,
  input: GrantAssertionFixture,
): Promise<string> {
  const { override } = input;
  const value = override === undefined ? undefined : interpolate(override.value, world.values);
  const claim = (name: string, fallback: string): string =>
    override?.name === name ? (value ?? "") : fallback;
  const tenant = requireTenant(world, input.tenant);
  const now = Math.floor(Date.now() / 1000);
  const lifetime = Number(claim("lifetime", "60"));
  const tenantId = claim("tenantId", tenant.id);
  const privateKey = await importJWK(testServiceKey().privateJwk, "ES256");
  return new SignJWT(tenantId === "" ? {} : { tenantId })
    .setProtectedHeader({ alg: "ES256", kid: "client-key" })
    .setIssuer(claim("issuer", input.service))
    .setSubject(claim("subject", world.values.get(`${input.user}.id`) ?? ""))
    .setAudience(claim("audience", `http://${tenant.host}/`))
    .setJti(randomUUID())
    .setIssuedAt(now)
    .setExpirationTime(now + lifetime)
    .sign(privateKey);
}
