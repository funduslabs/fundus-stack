import type { ListPage } from "@fundusstack/server";
import { subjectOf } from "../../../shared/authorization/subjectOf.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { AuthorizedResourcesInput } from "../interfaces/AuthorizedResourcesInput.ts";
import { pageAuthorizedResourceIds } from "./pageAuthorizedResourceIds.ts";

/**
 * Lists the resources the caller itself has a permission on
 * (`pageAuthorizedResourceIds`): the subject is the `sub` of its token.
 */
export function listAuthorizedResourceIds(
  context: RequestContext,
  input: AuthorizedResourcesInput,
): Promise<ListPage<string>> {
  return pageAuthorizedResourceIds(context, { ...input, subject: subjectOf(context) });
}
