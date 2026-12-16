import { decryptSecret } from "../decryptSecret.ts";
import { encryptSecret } from "../encryptSecret.ts";
import type { AssociatedData } from "../interfaces/AssociatedData.ts";
import { parseCiphertext } from "../parseCiphertext.ts";
import { decryptWithKeyRings } from "./decryptWithKeyRings.ts";
import type { OAuthContext } from "./interfaces/OAuthContext.ts";

/**
 * A ciphertext under the active key of the client's key ring: unchanged
 * when it already is, else decrypted with any of the client's key rings
 * and encrypted again with the same associated data.
 */
export function reEncryptWithKeyRings(
  context: OAuthContext,
  ciphertext: string,
  associatedData: AssociatedData,
): string {
  if (parseCiphertext(ciphertext).keyId === context.keyRing.activeKeyId) {
    try {
      decryptSecret({ keyRing: context.keyRing, ciphertext, associatedData });
      return ciphertext;
    } catch {
      // A previous key ring may use the same key id; decrypt with every ring below.
    }
  }
  const plaintext = decryptWithKeyRings(context, { ciphertext, associatedData });
  return encryptSecret({ keyRing: context.keyRing, plaintext, associatedData });
}
