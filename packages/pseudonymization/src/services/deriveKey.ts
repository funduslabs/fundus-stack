import { hkdfSync } from "node:crypto";
import { lengthPrefixed } from "./lengthPrefixed.ts";
import { schemeLabel } from "../constants/schemeLabel.ts";

/** A 256-bit key derived with HKDF-SHA-256 from a key and the scheme label plus `context`. */
export function deriveKey(key: Uint8Array, context: readonly string[]): Buffer {
  return Buffer.from(hkdfSync("sha256", key, Buffer.alloc(0), lengthPrefixed([schemeLabel, ...context]), 32));
}
