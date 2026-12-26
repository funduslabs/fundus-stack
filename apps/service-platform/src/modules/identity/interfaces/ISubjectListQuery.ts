import type { IListRowsRequest } from "@fundusstack/server-sdk/http";

/**
 * One page of the sessions, authenticator apps or tokens of a user or service account to read.
 */
export interface ISubjectListQuery extends IListRowsRequest {
  /** The user or service account. */
  readonly subjectId: string;
}
