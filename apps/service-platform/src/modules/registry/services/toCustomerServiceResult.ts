import {
  applySparseFieldsets,
  createResourceDocument,
  type IOperationResult,
} from "@fundusstack/server-sdk/http";
import type { ICustomerService } from "../../../interfaces/ICustomerService.ts";
import { customerServiceEtagOf } from "./customerServiceEtagOf.ts";
import { toCustomerServiceResource } from "./toCustomerServiceResource.ts";

/**
 * The answer with one customer service: the resource and the `ETag`
 * without the manifest's reading (`customerServiceEtagOf`).
 *
 * @param input - The HTTP status, the service as stored and the sparse fieldsets.
 * @returns The operation result with the resource and the `ETag` header.
 */
export function toCustomerServiceResult(input: {
  readonly status: number;
  readonly customerService: ICustomerService;
  readonly fieldsets?: Parameters<typeof applySparseFieldsets>[0]["fieldsets"];
}): IOperationResult {
  const resource = toCustomerServiceResource(input.customerService);
  return {
    status: input.status,
    document: createResourceDocument({
      resource:
        input.fieldsets === undefined
          ? resource
          : applySparseFieldsets({ resource, fieldsets: input.fieldsets }),
    }),
    headers: { etag: customerServiceEtagOf(input.customerService) },
  };
}
