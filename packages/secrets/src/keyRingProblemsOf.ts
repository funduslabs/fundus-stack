import type { KeyRingConfig } from "./interfaces/KeyRingConfig.ts";

const KEY_ID_PATTERN = /^[A-Za-z0-9_-]{1,64}$/;
const BASE64_PATTERN = /^[A-Za-z0-9+/]{43}=$/;

/**
 * Checks a configured key ring. Returns one problem per mistake, with the
 * path inside the key ring (`keys.<id>`), and never a key's value.
 */
export function keyRingProblemsOf(
  config: KeyRingConfig,
): { readonly path: readonly string[]; readonly message: string }[] {
  const problems: { path: string[]; message: string }[] = [];
  const keyIds = Object.keys(config.keys);
  if (keyIds.length === 0) problems.push({ path: ["keys"], message: "At least one key is required." });
  for (const keyId of keyIds) {
    if (!KEY_ID_PATTERN.test(keyId)) {
      problems.push({ path: ["keys", keyId], message: "A key id is 1 to 64 letters, digits, _ or -." });
    }
    const key = config.keys[keyId] ?? "";
    if (!BASE64_PATTERN.test(key) || Buffer.from(key, "base64").length !== 32) {
      problems.push({ path: ["keys", keyId], message: "Must be the base64 of 32 bytes." });
    }
  }
  if (!Object.hasOwn(config.keys, config.active)) {
    problems.push({ path: ["active"], message: `The active key "${config.active}" is not one of keys.` });
  }
  return problems;
}
