import { type IResult, ok } from "@fundusstack/core";
import {
  createResourceResult,
  parseFieldsets,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server";
import { toProductResource } from "./toProductResource.ts";
import { readProduct } from "./readProduct.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { hasTenantPermission } from "../../../services/hasTenantPermission.ts";
import type { GetProductRequest } from "../interfaces/GetProductRequest.ts";

/**
 * `GET /organization/products/{id}`: one product the caller may see, with
 * whether it is enabled.
 */
export async function getProductHandler(
  context: RequestContext,
  input: GetProductRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const view = await readProduct(context, { product: input.path.id });
  if (!view.isOk) return view;
  const administrator = await hasTenantPermission(context, { permission: "platform.manage_organization" });
  if (!administrator.isOk) return administrator;
  return ok(
    createResourceResult({
      status: 200,
      resource: toProductResource(view.value.product, view.value.enabled, administrator.value),
      fieldsets: parseFieldsets(input.query),
    }),
  );
}
