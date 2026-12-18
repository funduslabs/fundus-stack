import { err, type IError, type IResult, ok } from "@fundusstack/core";
import type { ApiOperation } from "../apiCoverage/interfaces/ApiOperation.ts";
import { readApiOperations } from "../apiCoverage/readApiOperations.ts";

/**
 * The operation of the service's saved OpenAPI document with the
 * `operationId`; `not_found` when the document has none, and fails like
 * `readApiOperations`.
 */
export function operationNamed(
  coverageDirectory: string,
  operationId: string,
): IResult<ApiOperation, IError<"invalid_config" | "not_found">> {
  const operations = readApiOperations(coverageDirectory);
  if (!operations.isOk) return operations;
  const operation = operations.value.find((candidate) => candidate.operationId === operationId);
  if (operation === undefined) {
    return err({ code: "not_found", detail: `The OpenAPI document has no operation ${operationId}.` });
  }
  return ok(operation);
}
