import { type IError, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IApiOperation } from "../interfaces/IApiOperation.ts";
import type { IPathOperationsOfArgs } from "../interfaces/IPathOperationsOfArgs.ts";
import { apiOperationOf } from "./apiOperationOf.ts";
import { isJsonObject } from "./isJsonObject.ts";
import { operationObjectOf } from "./operationObjectOf.ts";
import { resolveReference } from "./resolveReference.ts";

/** HTTP methods of an OpenAPI path item. */
const METHODS = ["get", "put", "post", "delete", "options", "head", "patch", "trace"] as const;

/**
 * The operations of one path item of an OpenAPI document, its `$ref`
 * resolved.
 *
 * @param input - The OpenAPI document, its `$defs`, the path and the path item.
 * @returns The operations, or `invalid_config` for an operation or reference the document gets wrong.
 */
export function pathOperationsOf(
  input: IPathOperationsOfArgs,
): IResult<readonly IApiOperation[], IError<"invalid_config">> {
  const resolved = resolveReference(input.document, input.pathItem);
  if (!resolved.isOk) return resolved;
  const item = isJsonObject(resolved.value) ? resolved.value : {};
  const operations: IApiOperation[] = [];
  for (const method of METHODS.filter((name) => item[name] !== undefined)) {
    const operation = apiOperationOf({ ...input, method, operation: operationObjectOf(item[method]) });
    if (!operation.isOk) return operation;
    operations.push(operation.value);
  }
  return ok(operations);
}
