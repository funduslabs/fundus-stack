import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { applySparseFieldsets } from "../../../http/jsonApi/applySparseFieldsets.ts";
import { createResourceDocument } from "../../../http/jsonApi/createResourceDocument.ts";
import { parseFieldsets } from "../../../http/jsonApi/parseFieldsets.ts";
import { toPermissionResource } from "../mappers/toPermissionResource.ts";
import { readPermission } from "../services/readPermission.ts";

/**
 * `GET /organization/permissions/{id}`: one permission of the catalogue.
 * `include=product` is accepted; platform permissions have no product.
 */
export const getPermissionHandler: OperationHandler<"getPermission"> = async (context, input) => {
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
};
