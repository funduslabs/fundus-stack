import type { ISubjectReference } from "@fundusstack/server-sdk/spicedb";
import type { IListAuthorizedResourceIdsArgs } from "./IListAuthorizedResourceIdsArgs.ts";

/**
 * The resources of one subject to list.
 */
export interface IPageAuthorizedResourceIdsArgs extends IListAuthorizedResourceIdsArgs {
  /** Whom the list is about, `undefined` for a caller without a subject. */
  readonly subject: ISubjectReference | undefined;
}
