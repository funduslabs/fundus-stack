import type { KeyObject } from "node:crypto";
import { SIGNING_ALGORITHM } from "../constants/SIGNING_ALGORITHM.ts";

/**
 * The WebCrypto key that signs with a private key.
 *
 * @param key - The private key.
 * @returns The key for signatures only, not exportable.
 */
export function signingKeyOf(key: KeyObject): Promise<CryptoKey> {
  const pkcs8 = key.export({ type: "pkcs8", format: "der" });
  return globalThis.crypto.subtle.importKey("pkcs8", new Uint8Array(pkcs8), SIGNING_ALGORITHM, false, [
    "sign",
  ]);
}
