import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  createResourceResult,
  parseFieldsets,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import { toProductResource } from "./toProductResource.ts";
import { readProduct } from "./readProduct.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { hasTenantPermission } from "../../../services/hasTenantPermission.ts";
import type { IGetProductRequest } from "../interfaces/IGetProductRequest.ts";

/**
 * `GET /organization/products/{id}`: one product the caller may see, with
 * whether it is enabled.
 *
 * @param context - The request's context: caller, tenant and logger.
 * @param input - The validated request with the product's slug and sparse fieldsets.
 * @returns The `200` with the product, or the error of the lookup, e.g. `not_found`.
 */
export async function getProductHandler(
  context: IRequestContext,
  input: IGetProductRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const view = await readProduct(context, { product: input.path.id });
  if (!view.isOk) return view;
  const administrator = await hasTenantPermission(context, { permission: "platform.manage_organization" });
  if (!administrator.isOk) return administrator;
  return ok(
    createResourceResult({
      status: 200,
      resource: toProductResource(view.value.product, view.value.isEnabled, administrator.value),
      fieldsets: parseFieldsets(input.query),
    }),
  );
}
