import { createResourceResult, parseFieldsets, type OperationResult } from "@fundusstack/server";
import { toProductResource } from "../mappers/toProductResource.ts";
import { moduleViewOf } from "../services/moduleViewOf.ts";
import { readProduct } from "../services/readProduct.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { hasTenantPermission } from "../../../shared/authorization/index.ts";
import type { GetProductRequest } from "../interfaces/GetProductRequest.ts";

/**
 * `GET /organization/products/{id}`: one product the caller may see, with
 * whether it is enabled.
 */
export async function getProductHandler(
  context: RequestContext,
  input: GetProductRequest,
): Promise<OperationResult> {
  const view = await readProduct(context, { product: input.path.id });
  const administrator = await hasTenantPermission(context, { permission: "platform.manage_organization" });
  return createResourceResult({
    status: 200,
    resource: toProductResource(view.product, view.enabled, await moduleViewOf(context, view), administrator),
    fieldsets: parseFieldsets(input.query),
  });
}
