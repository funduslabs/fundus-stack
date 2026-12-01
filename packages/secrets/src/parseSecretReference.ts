import type { SecretReference } from "./interfaces/SecretReference.ts";

/** A segment of a Vault mount or path; `.` and `..` are refused separately. */
const VAULT_SEGMENT = "[A-Za-z0-9_.~@+=-]+";
const VAULT_PATTERN = new RegExp(
  `^vault://(${VAULT_SEGMENT})/(${VAULT_SEGMENT}(?:/${VAULT_SEGMENT})*)#([A-Za-z0-9_.-]+)$`,
);
const AZURE_KEY_VAULT_PATTERN =
  /^azkv:\/\/([A-Za-z][A-Za-z0-9-]{1,22}[A-Za-z0-9])\/([A-Za-z0-9-]{1,127})(?:\/([0-9A-Fa-f]{32}))?$/;

/**
 * Parses a secret reference:
 *
 * - `vault://<mount>/<path>#<field>`, e.g. `vault://secret/mcp/github#token`
 * - `azkv://<vault>/<secret>[/<version>]`, e.g. `azkv://example-kv/github-token`
 *
 * Returns `undefined` for anything else, including `.` or `..` segments,
 * empty segments, query strings and unknown schemes.
 */
export function parseSecretReference(text: string): SecretReference | undefined {
  const vault = VAULT_PATTERN.exec(text);
  if (vault !== null) {
    const [, mount = "", path = "", field = ""] = vault;
    if ([mount, ...path.split("/")].some((segment) => segment === "." || segment === "..")) return undefined;
    return { scheme: "vault", mount, path, field };
  }
  const azure = AZURE_KEY_VAULT_PATTERN.exec(text);
  if (azure === null) return undefined;
  const [, vaultName = "", secret = "", version] = azure;
  if (vaultName.includes("--")) return undefined;
  return version === undefined
    ? { scheme: "azkv", vault: vaultName, secret }
    : { scheme: "azkv", vault: vaultName, secret, version: version.toLowerCase() };
}
