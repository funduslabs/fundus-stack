import { isNormalizedPath } from "@fundusstack/manifest";
import type { ApplicationContext } from "../interfaces/ApplicationContext.ts";
import type { Address } from "./interfaces/Address.ts";

/**
 * Whether the address serves the request: the operator address only the
 * operations of the platform whose `servers` name it, as the path was sent;
 * the address of a tenant every request but an operation that only the
 * operator address serves.
 */
export async function isServedAt(input: {
  readonly application: ApplicationContext;
  readonly address: Address;
  readonly method: string;
  readonly rawPath: string;
  readonly isProductCall: boolean;
}): Promise<boolean> {
  const { address } = input;
  const isOperator = address.address === "operator";
  if (input.isProductCall) return !isOperator;
  if (isOperator && !isNormalizedPath(input.rawPath)) return false;
  const operation = await input.application.platformOperations.operationOf({
    method: input.method,
    path: input.rawPath,
  });
  if (operation === undefined) return !isOperator;
  return operation.hosts.has(isOperator ? "operatorHost" : "tenantHost");
}
