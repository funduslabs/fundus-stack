import type { IPageQuery } from "@fundusstack/server";
import type { AssignmentKind } from "../../../interfaces/AssignmentKind.ts";
import type { AssignmentHolder } from "./AssignmentHolder.ts";

/**
 * A page of the direct roles or permissions of a user, team or service account.
 */
export interface HolderAssignmentsInput {
  /** The user, team or service account of the path. */
  readonly holder: AssignmentHolder;
  /** Roles or permissions. */
  readonly kind: AssignmentKind;
  /** The validated query (`page[…]`). */
  readonly query: IPageQuery;
}
