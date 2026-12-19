import type { ISecretReference } from "../interfaces/ISecretReference.ts";

/** A segment of a Vault mount or path; `.` and `..` are refused separately. */
const VAULT_SEGMENT = "[A-Za-z0-9_.~@+=-]+";
/** The pattern of a Vault reference. */
function vaultPattern(): RegExp {
  return new RegExp(
    `^vault://(${VAULT_SEGMENT})/(${VAULT_SEGMENT}(?:/${VAULT_SEGMENT})*)(?:\\?version=([1-9][0-9]{0,9}))?#([A-Za-z0-9_.-]+)$`,
  );
}
const AZURE_KEY_VAULT_PATTERN =
  /^azkv:\/\/([A-Za-z][A-Za-z0-9-]{1,22}[A-Za-z0-9])\/([A-Za-z0-9-]{1,127})(?:\/([0-9A-Fa-f]{32}))?$/;

/**
 * Parses a secret reference:
 *
 * - `vault://<mount>/<path>[?version=<n>]#<field>`, e.g. `vault://secret/mcp/github#token`
 *   or, pinned to version 3 of a KV v2 secret, `vault://secret/mcp/github?version=3#token`
 * - `azkv://<vault>/<secret>[/<version>]`, e.g. `azkv://example-kv/github-token`
 *
 * Returns `undefined` for anything else, including `.` or `..` segments,
 * empty segments, query strings other than `?version=<n>` and unknown schemes.
 *
 * @param text - The reference text, e.g. from configuration.
 * @returns The parsed reference, or `undefined` when the text is not a valid reference.
 */
export function parseSecretReference(text: string): ISecretReference | undefined {
  const vault = vaultPattern().exec(text);
  return vault === null ? azureKeyVaultReferenceOf(text) : vaultReferenceOf(vault);
}

/** The Vault reference of a match of `vaultPattern`. */
function vaultReferenceOf(match: RegExpExecArray): ISecretReference | undefined {
  const [, mount = "", path = "", version, field = ""] = match;
  if ([mount, ...path.split("/")].some((segment) => segment === "." || segment === "..")) return undefined;
  return version === undefined
    ? { scheme: "vault", mount, path, field }
    : { scheme: "vault", mount, path, field, version: Number(version) };
}

/** The Azure Key Vault reference of the text, if it is one. */
function azureKeyVaultReferenceOf(text: string): ISecretReference | undefined {
  const azure = AZURE_KEY_VAULT_PATTERN.exec(text);
  if (azure === null) return undefined;
  const [, vaultName = "", secret = "", version] = azure;
  if (vaultName.includes("--")) return undefined;
  return version === undefined
    ? { scheme: "azkv", vault: vaultName, secret }
    : { scheme: "azkv", vault: vaultName, secret, version: version.toLowerCase() };
}
