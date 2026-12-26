import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import { decryptSecret } from "../../secrets/services/decryptSecret.ts";
import { encryptSecret } from "../../secrets/services/encryptSecret.ts";
import type { IAssociatedData } from "../../secrets/interfaces/IAssociatedData.ts";
import type { ISecretError } from "../../secrets/interfaces/ISecretError.ts";
import { parseCiphertext } from "../../secrets/services/parseCiphertext.ts";
import { decryptWithKeyRings } from "./decryptWithKeyRings.ts";
import type { IOAuthContext } from "../interfaces/IOAuthContext.ts";

/**
 * A ciphertext under the active key of the client's key ring: unchanged
 * when it already is, else decrypted with any of the client's key rings
 * and encrypted again with the same associated data.
 *
 * @param context - The client's configuration with its key rings.
 * @param ciphertext - The stored ciphertext.
 * @param associatedData - The binding the ciphertext was encrypted with and keeps.
 * @returns The ciphertext under the active key, or the error of the decryption or encryption.
 */
export function reEncryptWithKeyRings(
  context: IOAuthContext,
  ciphertext: string,
  associatedData: IAssociatedData,
): IResult<string, ISecretError> {
  const parts = parseCiphertext(ciphertext);
  if (!parts.isOk) return parts;
  // A previous key ring may use the same key id, so the ciphertext must also decrypt with the active ring.
  if (
    parts.value.keyId === context.keyRing.activeKeyId &&
    decryptSecret({ keyRing: context.keyRing, ciphertext, associatedData }).isOk
  ) {
    return ok(ciphertext);
  }
  const plaintext = decryptWithKeyRings(context, { ciphertext, associatedData });
  if (!plaintext.isOk) return plaintext;
  return encryptSecret({ keyRing: context.keyRing, plaintext: plaintext.value, associatedData });
}
