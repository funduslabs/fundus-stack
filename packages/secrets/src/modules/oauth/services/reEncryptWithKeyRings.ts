import { type IResult, ok } from "@fundusstack/core";
import { decryptSecret } from "../../../services/decryptSecret.ts";
import { encryptSecret } from "../../../services/encryptSecret.ts";
import type { AssociatedData } from "../../../interfaces/AssociatedData.ts";
import type { SecretError } from "../../../interfaces/SecretError.ts";
import { parseCiphertext } from "../../../services/parseCiphertext.ts";
import { decryptWithKeyRings } from "./decryptWithKeyRings.ts";
import type { OAuthContext } from "../interfaces/OAuthContext.ts";

/**
 * A ciphertext under the active key of the client's key ring: unchanged
 * when it already is, else decrypted with any of the client's key rings
 * and encrypted again with the same associated data.
 */
export function reEncryptWithKeyRings(
  context: OAuthContext,
  ciphertext: string,
  associatedData: AssociatedData,
): IResult<string, SecretError> {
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
