import {
  applySparseFieldsets,
  createCollectionDocument,
  parseFieldsets,
  type OperationResult,
} from "@fundusstack/server";
import { parseInclude } from "../../../http/serverReaders.ts";
import { toPermissionResource } from "../../../services/toPermissionResource.ts";
import { listPermissions } from "../services/listPermissions.ts";
import { permissionIncludes } from "../services/permissionIncludes.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { ListPermissionsRequest } from "../interfaces/ListPermissionsRequest.ts";

/**
 * `GET /organization/permissions`: a page of the permission catalogue.
 * `include=product` is accepted; platform permissions have no product.
 */
export async function listPermissionsHandler(
  context: RequestContext,
  input: ListPermissionsRequest,
): Promise<OperationResult> {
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
}
