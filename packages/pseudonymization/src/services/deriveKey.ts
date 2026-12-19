import { hkdfSync } from "node:crypto";
import { lengthPrefixed } from "./lengthPrefixed.ts";
import { SCHEME_LABEL } from "../constants/SCHEME_LABEL.ts";

/**
 * A 256-bit key derived with HKDF-SHA-256 from a key and the scheme label plus `context`.
 *
 * @param key - The key material to derive from.
 * @param context - Labels that separate the purposes of the derived keys.
 * @returns The 32 derived bytes.
 */
export function deriveKey(key: Uint8Array, context: readonly string[]): Buffer {
  return Buffer.from(
    hkdfSync("sha256", key, Buffer.alloc(0), lengthPrefixed([SCHEME_LABEL, ...context]), 32),
  );
}
