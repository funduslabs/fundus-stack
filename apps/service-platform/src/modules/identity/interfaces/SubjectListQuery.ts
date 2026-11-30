import type { ListRowsRequest } from "../../../http/jsonApi/interfaces/ListRowsRequest.ts";

/**
 * One page of the sessions or authenticator apps of a user to read.
 */
export interface SubjectListQuery extends ListRowsRequest {
  /** The user (`usr_…`). */
  readonly subjectId: string;
}
