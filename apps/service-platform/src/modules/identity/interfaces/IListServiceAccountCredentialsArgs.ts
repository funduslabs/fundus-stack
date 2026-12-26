import type { IListQuery } from "@fundusstack/server-sdk/http";

/**
 * A page of the credentials of a service account to list.
 */
export interface IListServiceAccountCredentialsArgs {
  /** The service account of the path. */
  readonly serviceAccountId: string;
  /** The validated query: paging, sort and sparse fieldsets. */
  readonly query: IListQuery;
}
