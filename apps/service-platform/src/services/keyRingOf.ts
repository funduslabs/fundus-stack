import { err, type IResult } from "@fundusstack/platform-sdk/core";
import type { IKeyRing } from "@fundusstack/server-sdk/secrets";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { useDataKeys } from "../clients/useDataKeys.ts";

/**
 * The key ring of an owner (a tenant id or `installationKeyOwner`) for
 * `encryptSecret` and `decryptSecret`, or the error of the key management
 * with its code. Get it before a database transaction.
 *
 * @param owner - The owner of the keys.
 * @returns The key ring, or why it cannot be read.
 */
export async function keyRingOf(owner: string): Promise<IResult<IKeyRing, IRequestError>> {
  const keyRing = await useDataKeys().keyRingOf(owner);
  if (keyRing.isOk) return keyRing;
  const { code, detail, cause } = keyRing.error;
  return err({ code, detail, cause });
}
