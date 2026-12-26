import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import { createKeyRing, type IKeyRing } from "@fundusstack/server-sdk/secrets";
import type { IRequestError } from "@fundusstack/server-sdk/http";

/** The id of the one key in the ring of a secret. */
const KEY_ID = "k1";

/**
 * The key ring that holds only the data key of one secret.
 *
 * @param dataKey - The data key, base64 of 32 bytes.
 * @returns The key ring, or why the key is unusable.
 */
export function dataKeyRingOf(dataKey: string): IResult<IKeyRing, IRequestError> {
  const ring = createKeyRing({ active: KEY_ID, keys: { [KEY_ID]: dataKey } });
  return ring.isOk ? ok(ring.value) : ring;
}
