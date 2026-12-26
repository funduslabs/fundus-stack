import type { IPrincipalReference } from "@fundusstack/module-sdk/components";
import type { IAccessKind } from "./IAccessKind.ts";

/** The roles or the permissions of a user, team or service account, as a relationship of the API. */
export interface IAccessRelationship {
  /** The user, team or service account. */
  readonly subject: IPrincipalReference;
  /** Whether the relationship holds roles or permissions. */
  readonly kind: IAccessKind;
}
