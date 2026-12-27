import { isNormalizedPath } from "@fundusstack/platform-sdk/manifest";
import type { IOperatorAddress } from "./interfaces/IOperatorAddress.ts";
import type { ITenantAddress } from "./interfaces/ITenantAddress.ts";
import { usePlatformOperations } from "../clients/usePlatformOperations.ts";

/**
 * Whether the address serves the request: the operator address the
 * operations of the platform whose `servers` name it, as the path was sent,
 * and `/api/<slug>/…`, which goes to a service of the operators when the
 * platform admits it (else `404`); the address of a tenant every request but
 * an operation that only the operator address serves.
 *
 * @param input - The address the request came to, its method and raw path, and whether it calls a product.
 * @returns `true` when the address serves the request.
 */
export async function isServedAt(input: {
  readonly address: IOperatorAddress | ITenantAddress;
  readonly method: string;
  readonly rawPath: string;
  readonly isProductCall: boolean;
}): Promise<boolean> {
  const { address } = input;
  const isOperator = address.address === "operator";
  if (input.isProductCall) return true;
  if (isOperator && !isNormalizedPath(input.rawPath)) return false;
  const operation = await usePlatformOperations().operationOf({
    method: input.method,
    path: input.rawPath,
  });
  if (operation === undefined) return !isOperator;
  return operation.hosts.has(isOperator ? "operatorHost" : "tenantHost");
}
