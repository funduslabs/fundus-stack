import { applySparseFieldsets, createResourceDocument, type IOperationResult } from "@fundusstack/server";
import type { ITenantProductView } from "../interfaces/ITenantProductView.ts";
import { tenantProductEtagOf } from "./tenantProductEtagOf.ts";
import { toTenantProductResource } from "./toTenantProductResource.ts";

/**
 * The answer with one product of a tenant: the resource with the number of
 * its users and the `ETag` without it (`tenantProductEtagOf`).
 */
export function toTenantProductResult(input: {
  readonly status: number;
  readonly tenantId: string;
  readonly view: ITenantProductView;
  readonly fieldsets?: Parameters<typeof applySparseFieldsets>[0]["fieldsets"];
}): IOperationResult {
  const resource = toTenantProductResource(input.tenantId, input.view);
  return {
    status: input.status,
    document: createResourceDocument({
      resource:
        input.fieldsets === undefined
          ? resource
          : applySparseFieldsets({ resource, fieldsets: input.fieldsets }),
    }),
    headers: { etag: tenantProductEtagOf(input.tenantId, input.view) },
  };
}
