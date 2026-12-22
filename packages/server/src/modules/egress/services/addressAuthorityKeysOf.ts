import { createHash } from "node:crypto";
import type { IAddressAuthorityKeys } from "../interfaces/IAddressAuthorityKeys.ts";

/** Prefix of the Valkey keys of the certificate authorities of addresses. */
const KEY_PREFIX = "fundus:address-authority:";

/**
 * The Valkey keys the gateway and the platform share for the certificate
 * authorities that services register for addresses of a tenant: the gateway
 * caches the platform's answer per origin, the platform refuses that cache
 * when an entry of the tenant changes. A key holds the hash of the origin,
 * so neither its length nor its characters depend on what was entered.
 *
 * @param input - The tenant.
 * @returns The key of the cached answer per origin and the key of the change marker.
 */
export function addressAuthorityKeysOf(input: { readonly tenantId: string }): IAddressAuthorityKeys {
  return {
    cacheOf: (origin) =>
      `${KEY_PREFIX}cache:${input.tenantId}:${createHash("sha256").update(origin).digest("base64url")}`,
    changed: `${KEY_PREFIX}changed:${input.tenantId}`,
  };
}
