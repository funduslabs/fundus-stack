import type { ISecretUri } from "../interfaces/ISecretUri.ts";

/**
 * Writes a secret reference as text, the inverse of `parseSecretUri`.
 *
 * @param uri - The parsed reference.
 * @returns The reference as `secret://` text, such as `secret://payments/db/DB_PASSWORD`.
 */
export function formatSecretUri(uri: ISecretUri): string {
  const folder = uri.folder === "/" ? "" : `${uri.folder.slice(1)}/`;
  return `secret://${folder}${uri.name}`;
}
