import { isFundusError } from "@fundusstack/core";
import { decryptSecret } from "../decryptSecret.ts";
import type { DecryptSecretInput } from "../interfaces/DecryptSecretInput.ts";
import type { OAuthContext } from "./interfaces/OAuthContext.ts";

/**
 * Decrypts with the client's key ring, then with each of its previous key
 * rings, so ciphertexts from before a move to other keys still work. Key
 * ids may repeat across rings, so a failure in one ring tries the next.
 * When none decrypts, the error of a ring that held the key wins over
 * `encryption_key_unknown`.
 */
export function decryptWithKeyRings(
  context: OAuthContext,
  input: Omit<DecryptSecretInput, "keyRing">,
): string {
  let failure: unknown;
  for (const keyRing of [context.keyRing, ...context.previousKeyRings]) {
    try {
      return decryptSecret({ ...input, keyRing });
    } catch (error) {
      if (failure === undefined || !isFundusError(error) || error.code !== "encryption_key_unknown") {
        failure = error;
      }
    }
  }
  throw failure;
}
