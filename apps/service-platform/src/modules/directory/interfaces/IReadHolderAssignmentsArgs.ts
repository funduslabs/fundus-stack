import type { IPageQuery } from "@fundusstack/server-sdk/http";
import type { IAssignmentKind } from "../../../interfaces/IAssignmentKind.ts";
import type { IAssignmentHolder } from "./IAssignmentHolder.ts";

/**
 * A page of the direct roles or permissions of a user, team or service account.
 */
export interface IReadHolderAssignmentsArgs {
  /** The user, team or service account of the path. */
  readonly holder: IAssignmentHolder;
  /** Roles or permissions. */
  readonly kind: IAssignmentKind;
  /** The validated query (`page[…]`). */
  readonly query: IPageQuery;
}
