import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { applySparseFieldsets } from "../../../http/jsonApi/applySparseFieldsets.ts";
import { createCollectionDocument } from "../../../http/jsonApi/createCollectionDocument.ts";
import { parseFieldsets } from "../../../http/jsonApi/parseFieldsets.ts";
import { toMfaFactorResource } from "../mappers/toMfaFactorResource.ts";
import { listUserMfaFactors } from "../services/listUserMfaFactors.ts";

/**
 * `GET /organization/users/{id}/mfa`: a page of the user's authenticator apps.
 */
export const listUserMfaFactorsHandler: OperationHandler<"listUserMfaFactors"> = async (context, input) => {
  const page = await listUserMfaFactors(context, { userId: input.path.id, query: input.query });
  const fieldsets = parseFieldsets(input.query);
  return {
    status: 200,
    document: createCollectionDocument({
      resources: page.rows.map((factor) =>
        applySparseFieldsets({ resource: toMfaFactorResource(context, factor), fieldsets }),
      ),
      url: context.url,
      ...(page.nextCursor === undefined ? {} : { nextCursor: page.nextCursor }),
      ...(page.previousCursor === undefined ? {} : { previousCursor: page.previousCursor }),
    }),
  };
};
