import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { ReserveAssertionIdInput } from "../interfaces/ReserveAssertionIdInput.ts";
import { useValkey } from "../../../clients/useValkey.ts";

/**
 * Records the `jti` of a client assertion in Valkey, which every replica
 * shares, until the assertion can no longer be accepted.
 *
 * @param context - The request.
 * @param input - The record and how long it is kept.
 * @returns `false` when the record exists already: the assertion was used.
 */
export async function reserveAssertionId(
  context: RequestContext,
  input: ReserveAssertionIdInput,
): Promise<boolean> {
  const stored = await useValkey().set(
    `platform:client-assertion:${input.key}`,
    "1",
    "PX",
    input.ttlMs,
    "NX",
  );
  return stored === "OK";
}
