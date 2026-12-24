import { ok } from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { importJWK, SignJWT } from "jose";
import type { DemoAssertionInput } from "../interfaces/DemoAssertionInput.ts";
import type { PlatformWorld } from "../interfaces/PlatformWorld.ts";
import { testServiceKey } from "../service/testServiceKey.ts";

/**
 * Signs an assertion of the service for demos for the token endpoint at the
 * internal address: its client assertion, or with a person the assertion of a
 * jwt-bearer grant.
 */
export async function signDemoAssertion(world: PlatformWorld, input: DemoAssertionInput): Promise<string> {
  ok(world.internalTls, "The platform must answer at its internal address.");
  const { privateJwk } = testServiceKey(input.key ?? "demo");
  const now = Math.floor(Date.now() / 1000);
  return new SignJWT(input.person === undefined ? {} : { tenantId: input.person.tenantId })
    .setProtectedHeader({ alg: "ES256", kid: privateJwk.kid ?? "" })
    .setIssuer("demo")
    .setSubject(input.person?.userId ?? "demo")
    .setAudience(input.address ?? `https://localhost:${world.internalTls.platformPort}/`)
    .setJti(randomUUID())
    .setIssuedAt(now)
    .setExpirationTime(now + 60)
    .sign(await importJWK(privateJwk, "ES256"));
}
