import { err, type IError, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IApiOperation } from "../interfaces/IApiOperation.ts";
import { readApiOperations } from "./readApiOperations.ts";

/**
 * The operation of the service's saved OpenAPI document with the
 * `operationId`; `not_found` when the document has none, and fails like
 * `readApiOperations`.
 *
 * @param coverageDirectory - The folder where the test run saved the service's OpenAPI document.
 * @param operationId - The `operationId` to look up.
 * @returns The operation, `not_found`, or `invalid_config` when the document cannot be read.
 */
export function operationNamed(
  coverageDirectory: string,
  operationId: string,
): IResult<IApiOperation, IError<"invalid_config" | "not_found">> {
  const operations = readApiOperations(coverageDirectory);
  if (!operations.isOk) return operations;
  const operation = operations.value.find((candidate) => candidate.operationId === operationId);
  if (operation === undefined) {
    return err({ code: "not_found", detail: `The OpenAPI document has no operation ${operationId}.` });
  }
  return ok(operation);
}
