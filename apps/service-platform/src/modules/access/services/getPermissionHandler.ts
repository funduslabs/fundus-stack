import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  createResourceResult,
  parseFieldsets,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import { toPermissionResource } from "../../../services/toPermissionResource.ts";
import { readPermission } from "./readPermission.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IGetPermissionRequest } from "../interfaces/IGetPermissionRequest.ts";

/**
 * `GET /organization/permissions/{id}`: one permission of the catalogue.
 * `include=product` is accepted; platform permissions have no product.
 *
 * @param context - The request, whose tenant the catalogue is read for and whose URL the links use.
 * @param input - The validated request: the permission id in the path and the sparse fieldsets.
 * @returns The `200` answer with the permission, or why it could not be read, such as `not_found`.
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
