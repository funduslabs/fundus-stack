import type { IResult } from "@fundusstack/core";
import type { IListPage, IRequestError } from "@fundusstack/server";
import { subjectOf } from "../../../services/subjectOf.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { AuthorizedResourcesInput } from "../interfaces/AuthorizedResourcesInput.ts";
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
  context: RequestContext,
  input: AuthorizedResourcesInput,
): Promise<IResult<IListPage<string>, IRequestError>> {
  return pageAuthorizedResourceIds(context, { ...input, subject: subjectOf(context) });
}
