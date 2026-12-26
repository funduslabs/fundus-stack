import type { IResult } from "@fundusstack/platform-sdk/core";
import type { IListPage, IRequestError } from "@fundusstack/server-sdk/http";
import { subjectOf } from "../../../services/subjectOf.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IListAuthorizedResourceIdsArgs } from "../interfaces/IListAuthorizedResourceIdsArgs.ts";
import { pageAuthorizedResourceIds } from "./pageAuthorizedResourceIds.ts";

/**
 * Lists the resources the caller itself has a permission on
 * (`pageAuthorizedResourceIds`): the subject is the `sub` of its token.
 *
 * @param context - The request.
 * @param input - The query and the `Fundus-Consistency` of the request.
 * @returns The page of ids, or why it could not be read.
 */
export function listAuthorizedResourceIds(
  context: IRequestContext,
  input: IListAuthorizedResourceIdsArgs,
): Promise<IResult<IListPage<string>, IRequestError>> {
  return pageAuthorizedResourceIds(context, { ...input, subject: subjectOf(context) });
}
