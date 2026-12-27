import { interpolate } from "@fundusstack/testing-sdk/steps";
import { ok } from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { SignJWT } from "jose";
import type { ClientAssertionInput } from "../interfaces/ClientAssertionInput.ts";
import type { PlatformWorld } from "../interfaces/PlatformWorld.ts";
import { requireTenant } from "../requireTenant.ts";
import { createClientKey } from "./createClientKey.ts";

/**
 * Signs a client assertion (RFC 7523) of a registered application: valid,
 * or with one claim replaced (`issuer`, `subject`, `audience`, `jti`,
 * `lifetime` in seconds, or `key` to sign with a key nobody registered).
 */
export async function signClientAssertion(
  world: PlatformWorld,
  input: ClientAssertionInput,
): Promise<string> {
  const { override } = input;
  const value = override === undefined ? undefined : interpolate(override.value, world.values);
  const claim = (name: string, fallback: string): string =>
    override?.name === name ? (value ?? "") : fallback;
  const clientId = world.values.get(`${input.application}.clientId`) ?? "";
  const registered = world.clientKeys.get(input.application);
  ok(registered !== undefined, `${input.application} has no key.`);
  const signer = override?.name === "key" ? await createClientKey() : registered;
  const now = Math.floor(Date.now() / 1000);
  const lifetime = Number(claim("lifetime", "60"));
  return new SignJWT({})
    .setProtectedHeader({ alg: "ES256", kid: "client-key" })
    .setIssuer(claim("issuer", clientId))
    .setSubject(claim("subject", clientId))
    .setAudience(claim("audience", `http://${requireTenant(world, input.tenant).host}/`))
    .setJti(claim("jti", randomUUID()))
    .setIssuedAt(Math.min(now, now + lifetime - 60))
    .setExpirationTime(now + lifetime)
    .sign(signer.privateKey);
}
