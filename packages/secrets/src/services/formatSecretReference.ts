import type { ISecretReference } from "../interfaces/ISecretReference.ts";

/**
 * Writes a secret reference as text, the inverse of `parseSecretReference`.
 *
 * @param reference - The parsed reference.
 * @returns The reference as `vault://` text.
 */
export function formatSecretReference(reference: ISecretReference): string {
  const version = reference.version === undefined ? "" : `?version=${reference.version}`;
  return `vault://${reference.mount}/${reference.path}${version}#${reference.field}`;
}
