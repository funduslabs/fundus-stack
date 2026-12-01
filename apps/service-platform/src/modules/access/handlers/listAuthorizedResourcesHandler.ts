import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { toListLinks } from "../mappers/toListLinks.ts";
import { listAuthorizedResourceIds } from "../services/listAuthorizedResourceIds.ts";

/**
 * `GET /authz/resources`: ids of the resources a subject has a permission
 * on (plain JSON).
 */
export const listAuthorizedResourcesHandler: OperationHandler<"listAuthorizedResources"> = async (
  context,
  input,
) => {
  const consistency = input.headers["fundus-consistency"];
  const page = await listAuthorizedResourceIds(context, {
    query: input.query,
    ...(consistency === undefined ? {} : { consistency }),
  });
  return { status: 200, document: { resourceIds: page.items, links: toListLinks(context.url, page) } };
};
