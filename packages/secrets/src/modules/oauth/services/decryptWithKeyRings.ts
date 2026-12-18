import type { IResult } from "@fundusstack/core";
import { decryptSecret } from "../../../services/decryptSecret.ts";
import type { DecryptSecretInput } from "../../../interfaces/DecryptSecretInput.ts";
import type { SecretError } from "../../../interfaces/SecretError.ts";
import type { OAuthContext } from "../interfaces/OAuthContext.ts";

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
): IResult<string, SecretError> {
  let failure = decryptSecret({ ...input, keyRing: context.keyRing });
  if (failure.isOk) return failure;
  for (const keyRing of context.previousKeyRings) {
    const decrypted = decryptSecret({ ...input, keyRing });
    if (decrypted.isOk) return decrypted;
    if (decrypted.error.code !== "encryption_key_unknown") failure = decrypted;
  }
  return failure;
}
