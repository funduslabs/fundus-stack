import { err, type IError, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IKeyRing } from "../interfaces/IKeyRing.ts";
import { useKeyMaterial } from "../clients/useKeyMaterial.ts";

/**
 * The bytes of one key of a ring, or `undefined` when the ring does not
 * hold it. A key ring not made by this package throws.
 *
 * @param keyRing - The key ring made by `createKeyRing` or `keyRingSchema`.
 * @param keyId - The id of the key to look up.
 * @returns The 32 key bytes, `undefined` for an unknown id, or `internal` for a foreign key ring.
 */
export function keyOf(keyRing: IKeyRing, keyId: string): IResult<Buffer | undefined, IError<"internal">> {
  const keys = useKeyMaterial().get(keyRing);
  if (keys === undefined) {
    return err({ code: "internal", detail: "The key ring was not made by createKeyRing or keyRingSchema." });
  }
  return ok(keys.get(keyId));
}
