import type { IResult } from "@fundusstack/platform-sdk/core";
import { decryptSecret } from "../../secrets/services/decryptSecret.ts";
import type { IDecryptSecret } from "../../secrets/interfaces/IDecryptSecret.ts";
import type { ISecretError } from "../../secrets/interfaces/ISecretError.ts";
import type { IOAuthContext } from "../interfaces/IOAuthContext.ts";

/**
 * Decrypts with the client's key ring, then with each of its previous key
 * rings, so ciphertexts from before a move to other keys still work. Key
 * ids may repeat across rings, so a failure in one ring tries the next.
 * When none decrypts, the error of a ring that held the key wins over
 * `encryption_key_unknown`.
 *
 * @param context - The client's configuration with its key ring and previous key rings.
 * @param input - The ciphertext and the associated data it was encrypted with.
 * @returns The plaintext, or the most telling error of the key rings.
 */
export function decryptWithKeyRings(
  context: IOAuthContext,
  input: Omit<IDecryptSecret, "keyRing">,
): IResult<string, ISecretError> {
  let failure = decryptSecret({ ...input, keyRing: context.keyRing });
  if (failure.isOk) return failure;
  for (const keyRing of context.previousKeyRings) {
    const decrypted = decryptSecret({ ...input, keyRing });
    if (decrypted.isOk) return decrypted;
    if (decrypted.error.code !== "encryption_key_unknown") failure = decrypted;
  }
  return failure;
}
