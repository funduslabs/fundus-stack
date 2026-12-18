import { err, type IResult } from "@fundusstack/core";
import type { KeyRing } from "@fundusstack/secrets";
import type { RequestError } from "@fundusstack/server";
import type { ApplicationContext } from "../interfaces/ApplicationContext.ts";

/**
 * The key ring of an owner (a tenant id or `installationKeyOwner`) for
 * `encryptSecret` and `decryptSecret`, or the error of the key management
 * with its code. Get it before a database transaction.
 *
 * @param context - The data keys of the application.
 * @param owner - The owner of the keys.
 * @returns The key ring, or why it cannot be read.
 */
export async function keyRingOf(
  context: Pick<ApplicationContext, "dataKeys">,
  owner: string,
): Promise<IResult<KeyRing, RequestError>> {
  const keyRing = await context.dataKeys.keyRingOf(owner);
  if (keyRing.isOk) return keyRing;
  const { code, detail, cause } = keyRing.error;
  return err({ code, detail, cause });
}
