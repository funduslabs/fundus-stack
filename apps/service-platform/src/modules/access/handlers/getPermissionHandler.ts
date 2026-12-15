import {
  applySparseFieldsets,
  createResourceDocument,
  parseFieldsets,
  type OperationResult,
} from "@fundusstack/server";
import { toPermissionResource } from "../mappers/toPermissionResource.ts";
import { readPermission } from "../services/readPermission.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { GetPermissionRequest } from "../interfaces/GetPermissionRequest.ts";

/**
 * `GET /organization/permissions/{id}`: one permission of the catalogue.
 * `include=product` is accepted; platform permissions have no product.
 */
export async function getPermissionHandler(
  context: RequestContext,
  input: GetPermissionRequest,
): Promise<OperationResult> {
  const permission = await readPermission(context, { permissionId: input.path.id });
  return {
    status: 200,
    document: createResourceDocument({
      resource: applySparseFieldsets({
        resource: toPermissionResource(context, permission),
        fieldsets: parseFieldsets(input.query),
      }),
    }),
  };
}
