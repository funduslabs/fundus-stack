import type { AzureKeyVaultSecretReference } from "./interfaces/AzureKeyVaultSecretReference.ts";

const PATTERN =
  /^azkv:\/\/([A-Za-z][A-Za-z0-9-]{1,22}[A-Za-z0-9])\/([A-Za-z0-9-]{1,127})(?:\/([0-9A-Fa-f]{32}))?$/;

/**
 * Parses `azkv://<vault>/<secret>[/<version>]`, e.g. `azkv://example-kv/github-token`.
 *
 * @param text - The reference text.
 * @returns The parsed reference, or `undefined` when the text is not one.
 */
export function parseAzureKeyVaultReference(text: string): AzureKeyVaultSecretReference | undefined {
  const match = PATTERN.exec(text);
  if (match === null) return undefined;
  const [, vault = "", secret = "", version] = match;
  if (vault.includes("--")) return undefined;
  return version === undefined
    ? { scheme: "azkv", vault, secret }
    : { scheme: "azkv", vault, secret, version: version.toLowerCase() };
}
