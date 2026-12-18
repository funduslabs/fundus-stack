import { createResourceResult, parseFieldsets, type OperationResult } from "@fundusstack/server";
import { toProductResource } from "./toProductResource.ts";
import { readProduct } from "./readProduct.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { hasTenantPermission } from "../../../services/hasTenantPermission.ts";
import type { GetProductRequest } from "../interfaces/GetProductRequest.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * `GET /organization/products/{id}`: one product the caller may see, with
 * whether it is enabled.
 */
export async function getProductHandler(
  context: RequestContext,
  input: GetProductRequest,
): Promise<OperationResult> {
  const view = await readProduct(context, { product: input.path.id });
  const administrator = orThrowHttpError(
    await hasTenantPermission(context, { permission: "platform.manage_organization" }),
  );
  return createResourceResult({
    status: 200,
    resource: toProductResource(view.product, view.enabled, administrator),
    fieldsets: parseFieldsets(input.query),
  });
}
