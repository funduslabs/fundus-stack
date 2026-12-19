import type { IRolesCreateDocument } from "./IRolesCreateDocument.ts";

/**
 * A role to create from the request document.
 */
export interface ICreateRoleArgs {
  /** The validated request document. */
  readonly document: IRolesCreateDocument;
}
