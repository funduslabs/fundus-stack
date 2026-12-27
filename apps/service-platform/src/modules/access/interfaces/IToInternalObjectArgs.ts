import type { ISubjectReference } from "@fundusstack/server-sdk/spicedb";

/**
 * An object or subject of the authorisation API in a tenant.
 */
export interface IToInternalObjectArgs {
  /** The tenant of the request. */
  readonly tenantId: string;
  /** The object, optionally with a relation of a subject. */
  readonly object: ISubjectReference;
}
