import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { applySparseFieldsets } from "../../../http/jsonApi/applySparseFieldsets.ts";
import { createCollectionDocument } from "../../../http/jsonApi/createCollectionDocument.ts";
import { parseFieldsets } from "../../../http/jsonApi/parseFieldsets.ts";
import { parseInclude } from "../../../http/jsonApi/parseInclude.ts";
import { toPermissionResource } from "../mappers/toPermissionResource.ts";
import { listPermissions } from "../services/listPermissions.ts";
import { permissionIncludes } from "../services/permissionIncludes.ts";

/**
 * `GET /organization/permissions`: a page of the permission catalogue.
 * `include=product` is accepted; platform permissions have no product.
 */
export const listPermissionsHandler: OperationHandler<"listPermissions"> = async (context, input) => {
  parseInclude({ value: input.query.include, allowed: permissionIncludes });
  const page = await listPermissions(context, input.query);
  const fieldsets = parseFieldsets(input.query);
  return {
    status: 200,
    document: createCollectionDocument({
      resources: page.rows.map((permission) =>
        applySparseFieldsets({ resource: toPermissionResource(context, permission), fieldsets }),
      ),
      url: context.url,
      ...(page.nextCursor === undefined ? {} : { nextCursor: page.nextCursor }),
      ...(page.previousCursor === undefined ? {} : { previousCursor: page.previousCursor }),
    }),
  };
};
