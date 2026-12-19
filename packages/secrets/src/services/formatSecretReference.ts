import type { ISecretReference } from "../interfaces/ISecretReference.ts";

/**
 * Writes a secret reference as text, the inverse of `parseSecretReference`.
 *
 * @param reference - The parsed Vault or Azure Key Vault reference.
 * @returns The reference as `vault://` or `azkv://` text.
 */
export function formatSecretReference(reference: ISecretReference): string {
  if (reference.scheme === "vault") {
    const version = reference.version === undefined ? "" : `?version=${reference.version}`;
    return `vault://${reference.mount}/${reference.path}${version}#${reference.field}`;
  }
  const version = reference.version === undefined ? "" : `/${reference.version}`;
  return `azkv://${reference.vault}/${reference.secret}${version}`;
}
