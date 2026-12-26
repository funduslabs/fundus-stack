import { err } from "../../core/services/err.ts";
import { platformError } from "../errors/platformError.ts";
import type { ICreateSecretClientArgs } from "../interfaces/ICreateSecretClientArgs.ts";
import type { ISecretClient } from "../interfaces/ISecretClient.ts";
import type { ISecretClientContext } from "../interfaces/ISecretClientContext.ts";
import { cachedSecret } from "./cachedSecret.ts";
import { dropSecrets } from "./dropSecrets.ts";
import { secretReferenceOf } from "./secretReferenceOf.ts";
import { untilAborted } from "./untilAborted.ts";

/** A name the manifest can declare; another one would fail the whole request. */
const DECLARED_NAME = /^[A-Z_][A-Z0-9_]{0,127}$/u;
/** How long a value is used without asking again. */
const TTL_MS = 60_000;
/** The greatest age of a value used during an outage. */
const STALE_IF_ERROR_MS = 900_000;
/** After how long an unanswered request counts as an outage: longer than the 10 s the platform gives a source. */
const TIMEOUT_MS = 15_000;

/**
 * Creates the client that resolves the secrets bound to a service
 * (`POST /secret-resolutions`), in batches, and keeps them in the memory of
 * the process only.
 *
 * @param input - The platform's URL, the service's credentials and, optionally, the times of the cache.
 * @returns The client; one per process.
 */
export function createSecretClient(input: ICreateSecretClientArgs): ISecretClient {
  const context: ISecretClientContext = {
    input,
    ttlMs: input.ttlMs ?? TTL_MS,
    staleIfErrorMs: input.staleIfErrorMs ?? STALE_IF_ERROR_MS,
    timeoutMs: input.timeoutMs ?? TIMEOUT_MS,
    cache: new Map(),
    queues: new Map(),
  };
  return {
    resolve: async (reference, { tenantId, signal }) => {
      const checked = secretReferenceOf(reference);
      if (!checked.isOk) return checked;
      return untilAborted(cachedSecret(context, tenantId, { reference: checked.value }), signal);
    },
    resolveDeclared: async (declaredName, { tenantId, signal }) => {
      if (!DECLARED_NAME.test(declaredName)) {
        return err(platformError("bad_request", "This is not the name of a declared secret."));
      }
      return untilAborted(cachedSecret(context, tenantId, { declaredName }), signal);
    },
    handleEvent: (event) => dropSecrets(context, event),
  };
}
