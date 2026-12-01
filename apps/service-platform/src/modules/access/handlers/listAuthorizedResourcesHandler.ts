import type { OperationResult } from "@fundusstack/server";
import { toListLinks } from "../mappers/toListLinks.ts";
import { listAuthorizedResourceIds } from "../services/listAuthorizedResourceIds.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { ListAuthorizedResourcesRequest } from "../interfaces/ListAuthorizedResourcesRequest.ts";

/**
 * `GET /authz/resources`: ids of the resources a subject has a permission
 * on (plain JSON).
 */
export async function listAuthorizedResourcesHandler(
  context: RequestContext,
  input: ListAuthorizedResourcesRequest,
): Promise<OperationResult> {
  const consistency = input.headers["fundus-consistency"];
  const page = await listAuthorizedResourceIds(context, {
    query: input.query,
    ...(consistency === undefined ? {} : { consistency }),
  });
  return { status: 200, document: { resourceIds: page.items, links: toListLinks(context.url, page) } };
}
