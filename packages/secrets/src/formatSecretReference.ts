import type { SecretReference } from "./interfaces/SecretReference.ts";

/**
 * Writes a secret reference as text, the inverse of `parseSecretReference`.
 */
export function formatSecretReference(reference: SecretReference): string {
  if (reference.scheme === "vault") return `vault://${reference.mount}/${reference.path}#${reference.field}`;
  const version = reference.version === undefined ? "" : `/${reference.version}`;
  return `azkv://${reference.vault}/${reference.secret}${version}`;
}
