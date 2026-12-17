import type { IResourceVersion } from "../interfaces/IResourceVersion.ts";

/**
 * `If-Match` with the version read, when the platform gave one.
 *
 * @param version The resource as read.
 * @returns The option of `sendJsonApi`, or none.
 */
export function ifMatchOf(version: IResourceVersion): { readonly ifMatch?: string } {
  return version.etag === undefined ? {} : { ifMatch: version.etag };
}
