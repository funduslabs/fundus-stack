import type { IListRowsRequest } from "@fundusstack/server";

/**
 * One page of the sessions, authenticator apps or tokens of a user or service account to read.
 */
export interface SubjectListQuery extends IListRowsRequest {
  /** The user or service account. */
  readonly subjectId: string;
}
