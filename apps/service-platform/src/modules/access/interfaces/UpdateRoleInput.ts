import type { RolesUpdateDocument } from "../../../generated/interfaces/RolesUpdateDocument.ts";

/**
 * A change of a role from the request document.
 */
export interface UpdateRoleInput {
  /** Id of the role of the path. */
  readonly roleId: string;
  /** The validated request document. */
  readonly document: RolesUpdateDocument;
  /** `If-Match` of the request. */
  readonly ifMatch: string;
}
