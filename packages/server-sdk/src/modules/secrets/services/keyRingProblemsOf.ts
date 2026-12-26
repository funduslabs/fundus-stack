import type { IKeyRingConfig } from "../interfaces/IKeyRingConfig.ts";

const KEY_ID_PATTERN = /^[A-Za-z0-9_-]{1,64}$/;
const BASE64_PATTERN = /^[A-Za-z0-9+/]{43}=$/;

/**
 * Checks a configured key ring. Returns one problem per mistake, with the
 * path inside the key ring (`keys.<id>`). Messages never contain a
 * configured value: `active` or a key may hold key material by mistake.
 *
 * @param config - The configured key ring: the active key id and the base64 key of every key id.
 * @returns The problems, each with its path and a message; empty when the key ring is valid.
 */
export function keyRingProblemsOf(
  config: IKeyRingConfig,
): { readonly path: readonly string[]; readonly message: string }[] {
  const problems: { path: string[]; message: string }[] = [];
  const keyIds = Object.keys(config.keys);
  if (keyIds.length === 0) problems.push({ path: ["keys"], message: "At least one key is required." });
  const seen = new Set<string>();
  for (const keyId of keyIds) {
    if (!KEY_ID_PATTERN.test(keyId)) {
      problems.push({ path: ["keys", keyId], message: "A key id is 1 to 64 letters, digits, _ or -." });
    }
    const key = config.keys[keyId] ?? "";
    if (!BASE64_PATTERN.test(key)) {
      problems.push({ path: ["keys", keyId], message: "Must be the base64 of 32 bytes." });
    } else if (seen.has(key)) {
      problems.push({ path: ["keys", keyId], message: "Every key id needs its own, newly generated key." });
    }
    seen.add(key);
  }
  if (!Object.hasOwn(config.keys, config.active)) {
    problems.push({ path: ["active"], message: "Must be the id of one of keys." });
  }
  return problems;
}
