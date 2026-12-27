import { attempt, type ILogger } from "@fundusstack/platform-sdk/core";
import { ADDRESS_AUTHORITY_CHANGE_MS, addressAuthorityKeysOf } from "@fundusstack/server-sdk/http";
import type { Valkey } from "iovalkey";

/**
 * Creates the call that makes `service-gateway` ask here again which
 * certificate authority it trusts for an address of a tenant. Every change
 * of the entries, and of the products whose entries count, calls it inside
 * its transaction, before it commits: while the marker stands, the gateway
 * uses nothing it cached for the tenant, also nothing it read just before
 * the commit, and every such entry ends before the marker does. A Valkey
 * that does not answer does not stop the change; the gateway then takes it
 * when its cached entry ends, within `ADDRESS_AUTHORITY_CACHE_MS`.
 *
 * @param input - The Valkey connection the marker is written to and the logger of its failures.
 * @returns The call that takes the tenant.
 */
export function createAddressAuthorityRefusals(input: {
  readonly valkey: Valkey;
  readonly logger: ILogger;
}): (tenantId: string) => Promise<void> {
  return async (tenantId) => {
    const { changed } = addressAuthorityKeysOf({ tenantId });
    const written = await attempt(() => input.valkey.set(changed, "1", "PX", ADDRESS_AUTHORITY_CHANGE_MS));
    if (written.isOk) return;
    input.logger.warn("cached certificate authorities of addresses could not be refused", {
      tenantId,
      error: written.error,
    });
  };
}
