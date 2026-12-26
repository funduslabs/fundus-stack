import { FundusError } from "@fundusstack/platform-sdk/core";
import type { IAddress } from "./interfaces/IAddress.ts";

/** `Authorization: Bearer` with a compact JWT. */
const BEARER_JWT = /^Bearer +([\w-]+\.([\w-]+)\.[\w-]+)$/iu;

/**
 * Refuses a JWT a client sends to an address it was not issued for: the
 * services behind the gateway take the tenant from the JWT alone, never from
 * `Host` (note "Tenancy", Addressing), so a JWT whose `tenantId` names
 * another tenant than the address, or a JWT without `tenantId` (an
 * operator's) at the address of a tenant, or one with `tenantId` at the
 * operator address, is `401` `unauthenticated` here, as the platform would
 * have answered on the host; so is a JWT whose payload cannot be read, which
 * names no tenant at all. The JWT is only read, not verified: the service
 * verifies it.
 *
 * @param input - The `Authorization` header of the request, or `null`, and the address it came to.
 */
export function assertJwtOfAddress(input: {
  readonly authorization: string | null;
  readonly address: IAddress;
}): void {
  const match = input.authorization === null ? null : BEARER_JWT.exec(input.authorization);
  if (match === null) return;
  const tenantId = tenantIdOf(match[2] ?? "");
  const expected = input.address.address === "tenant" ? input.address.tenantId : undefined;
  if (tenantId !== null && tenantId === expected) return;
  throw new FundusError("unauthenticated", "A valid credential is required.", { status: 401 });
}

/** The `tenantId` a JWT's payload claims; `null` when the payload is no JSON object. */
function tenantIdOf(payload: string): unknown {
  try {
    const claims: unknown = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    if (typeof claims !== "object" || claims === null) return null;
    return "tenantId" in claims ? claims.tenantId : undefined;
  } catch {
    return null;
  }
}
