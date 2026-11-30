import type { ListRowsRequest } from "../../../http/jsonApi/interfaces/ListRowsRequest.ts";

/**
 * One page of the sessions, authenticator apps or tokens of a user or service account to read.
 */
export interface SubjectListQuery extends ListRowsRequest {
  /** The user (`usr_…`) or service account (`sac_…`). */
  readonly subjectId: string;
}
