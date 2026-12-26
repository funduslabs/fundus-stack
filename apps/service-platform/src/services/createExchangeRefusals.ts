import { attempt, type ILogger } from "@fundusstack/platform-sdk/core";
import { EXCHANGE_REVOCATION_MS, exchangeKeysOf } from "@fundusstack/server-sdk/http";
import type { Valkey } from "iovalkey";

/**
 * Creates the call that deletes what `service-gateway` cached for revoked
 * credentials and refuses anything it caches for them from now on, so that
 * the next request is authenticated here again (note "Authentication",
 * Deactivation). The keys are written inside the revoking transaction, before
 * it commits: an entry written meanwhile is refused too. A Valkey that does
 * not answer does not stop the revocation; the gateway then drops the
 * credential when its cached JWT ends.
 *
 * @param input - The Valkey connection the keys are written to and the logger of its failures.
 * @returns The call that takes the hashes of the revoked credentials.
 */
export function createExchangeRefusals(input: {
  readonly valkey: Valkey;
  readonly logger: ILogger;
}): (credentialHashes: readonly string[]) => Promise<void> {
  return async (credentialHashes) => {
    const pipeline = input.valkey.pipeline();
    for (const credentialHash of credentialHashes) {
      const keys = exchangeKeysOf(credentialHash);
      pipeline.set(keys.revoked, "1", "PX", EXCHANGE_REVOCATION_MS).del(keys.cache);
    }
    const results = await attempt(() => pipeline.exec());
    const error = results.isOk ? results.value?.find(([failed]) => failed !== null)?.[0] : results.error;
    if (error !== undefined && error !== null) {
      input.logger.warn("cached exchanges of revoked credentials could not be deleted", { error });
    }
  };
}
