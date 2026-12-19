import { type IResult, ok } from "@fundusstack/core";
import {
  createResourceResult,
  parseFieldsets,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server";
import { toPermissionResource } from "../../../services/toPermissionResource.ts";
import { readPermission } from "./readPermission.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IGetPermissionRequest } from "../interfaces/IGetPermissionRequest.ts";

/**
 * `GET /organization/permissions/{id}`: one permission of the catalogue.
 * `include=product` is accepted; platform permissions have no product.
 */
export async function getPermissionHandler(
  context: IRequestContext,
  input: IGetPermissionRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const permission = await readPermission(context, { permissionId: input.path.id });
  if (!permission.isOk) return permission;
  return ok(
    createResourceResult({
      status: 200,
      resource: toPermissionResource(context, permission.value),
      fieldsets: parseFieldsets(input.query),
    }),
  );
}
