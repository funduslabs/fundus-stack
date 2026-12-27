import {
  applySparseFieldsets,
  createCollectionDocument,
  parseFieldsets,
  type IOperationResult,
  parseInclude,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import { toPermissionResource } from "../../../services/toPermissionResource.ts";
import { listPermissions } from "./listPermissions.ts";
import { PERMISSION_INCLUDES } from "./PERMISSION_INCLUDES.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IListPermissionsRequest } from "../interfaces/IListPermissionsRequest.ts";

/**
 * `GET /organization/permissions`: a page of the permission catalogue.
 * `include=product` is accepted; platform permissions have no product.
 *
 * @param context - The request, whose tenant the catalogue is read for and whose URL the page links use.
 * @param input - The validated request: namespace and product filters, cursor, page size, `include` and fieldsets.
 * @returns The `200` answer with the page, or why it could not be read, such as an unknown `include`.
 */
export async function listPermissionsHandler(
  context: IRequestContext,
  input: IListPermissionsRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const include = parseInclude({ value: input.query.include, allowed: PERMISSION_INCLUDES });
  if (!include.isOk) return include;
  const listed = await listPermissions(context, input.query);
  if (!listed.isOk) return listed;
  const page = listed.value;
  const fieldsets = parseFieldsets(input.query);
  return ok({
    status: 200,
    document: createCollectionDocument({
      resources: page.rows.map((permission) =>
        applySparseFieldsets({ resource: toPermissionResource(context, permission), fieldsets }),
      ),
      url: context.url,
      ...(page.nextCursor === undefined ? {} : { nextCursor: page.nextCursor }),
      ...(page.previousCursor === undefined ? {} : { previousCursor: page.previousCursor }),
    }),
  });
}
