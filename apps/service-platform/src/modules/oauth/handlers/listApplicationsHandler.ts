import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { applySparseFieldsets } from "../../../http/jsonApi/applySparseFieldsets.ts";
import { createCollectionDocument } from "../../../http/jsonApi/createCollectionDocument.ts";
import { parseFieldsets } from "../../../http/jsonApi/parseFieldsets.ts";
import { toApplicationResource } from "../mappers/toApplicationResource.ts";
import { listApplications } from "../services/listApplications.ts";

/**
 * `GET /organization/applications`: a page of the organization's applications.
 */
export const listApplicationsHandler: OperationHandler<"listApplications"> = async (context, input) => {
  const page = await listApplications(context, input.query);
  const fieldsets = parseFieldsets(input.query);
  return {
    status: 200,
    document: createCollectionDocument({
      resources: page.rows.map((application) =>
        applySparseFieldsets({ resource: toApplicationResource(context, application), fieldsets }),
      ),
      url: context.url,
      ...(page.nextCursor === undefined ? {} : { nextCursor: page.nextCursor }),
      ...(page.previousCursor === undefined ? {} : { previousCursor: page.previousCursor }),
    }),
  };
};
