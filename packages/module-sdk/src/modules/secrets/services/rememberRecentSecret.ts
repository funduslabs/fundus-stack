import { RECENT_SECRETS_LIMIT } from "../constants/RECENT_SECRETS_LIMIT.ts";
import { readRecentSecrets } from "./readRecentSecrets.ts";

/**
 * Keeps the reference of a secret the user chose, never its value, as the
 * most recent one in this browser.
 *
 * @param key The key of `recentSecretsKey`.
 * @param reference The reference, `secret://<folder>/<NAME>`.
 */
export function rememberRecentSecret(key: string, reference: string): void {
  const recent = [reference, ...readRecentSecrets(key).filter((item) => item !== reference)];
  try {
    localStorage.setItem(key, JSON.stringify(recent.slice(0, RECENT_SECRETS_LIMIT)));
  } catch {
    // Storage may be full or switched off: the secret is chosen all the same.
  }
}
