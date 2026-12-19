import type { IRequestSettings } from "@fundusstack/api-client";
import type { IPageSize } from "./IPageSize.ts";

/**
 * Which page of what belongs to one resource to read: the assignees of a
 * role or permission, the members of a team, the credentials of a service
 * account.
 */
export interface IRelationshipPageRequest {
  /** The id of the role, permission, team or service account. */
  readonly id: string;
  /** The page size and abort signal, if any. */
  readonly input: (IPageSize & IRequestSettings) | undefined;
  /** The cursor of the page, or `undefined` for the first one. */
  readonly after: string | undefined;
}
