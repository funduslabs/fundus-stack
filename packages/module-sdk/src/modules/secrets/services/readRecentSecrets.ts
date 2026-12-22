import { RECENT_SECRETS_LIMIT } from "../constants/RECENT_SECRETS_LIMIT.ts";

/**
 * The references of the secrets a user chose last in this browser.
 *
 * @param key The key of `recentSecretsKey`.
 * @returns The references, the last one first; none when they cannot be read.
 */
export function readRecentSecrets(key: string): readonly string[] {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(key) ?? "[]");
    if (!Array.isArray(stored)) return [];
    return stored.filter((item): item is string => typeof item === "string").slice(0, RECENT_SECRETS_LIMIT);
  } catch {
    // Storage may be switched off or hold something else: the field works without recent secrets.
    return [];
  }
}
