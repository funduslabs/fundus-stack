import type { IRolesUpdateDocument } from "./IRolesUpdateDocument.ts";

/**
 * A change of a role from the request document.
 */
export interface IUpdateRoleArgs {
  /** Id of the role of the path. */
  readonly roleId: string;
  /** The validated request document. */
  readonly document: IRolesUpdateDocument;
  /** `If-Match` of the request. */
  readonly ifMatch: string;
}
