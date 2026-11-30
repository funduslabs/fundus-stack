import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { applySparseFieldsets } from "../../../http/jsonApi/applySparseFieldsets.ts";
import { createCollectionDocument } from "../../../http/jsonApi/createCollectionDocument.ts";
import { parseFieldsets } from "../../../http/jsonApi/parseFieldsets.ts";
import { toAuthorizedApplicationResource } from "../mappers/toAuthorizedApplicationResource.ts";
import { listUserApplications } from "../services/listUserApplications.ts";

/**
 * `GET /organization/users/{id}/applications`: a page of the applications
 * the user has authorised.
 */
export const listUserApplicationsHandler: OperationHandler<"listUserApplications"> = async (
  context,
  input,
) => {
  const page = await listUserApplications(context, { userId: input.path.id, query: input.query });
  const fieldsets = parseFieldsets(input.query);
  return {
    status: 200,
    document: createCollectionDocument({
      resources: page.rows.map((authorized) =>
        applySparseFieldsets({ resource: toAuthorizedApplicationResource(context, authorized), fieldsets }),
      ),
      url: context.url,
      ...(page.nextCursor === undefined ? {} : { nextCursor: page.nextCursor }),
      ...(page.previousCursor === undefined ? {} : { previousCursor: page.previousCursor }),
    }),
  };
};
