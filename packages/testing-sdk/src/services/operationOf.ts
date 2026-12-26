import { type IError, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { compileOperationPatterns } from "./compileOperationPatterns.ts";
import type { IApiOperation } from "../interfaces/IApiOperation.ts";
import { readApiOperations } from "./readApiOperations.ts";
import type { IContractRequest } from "../interfaces/IContractRequest.ts";

/**
 * The operation of the service's saved OpenAPI document a request
 * addresses (same method, path matching the template), if any; fails
 * like `readApiOperations`.
 *
 * @param input - The request a step sends, with its method, path and the steps' coverage folder.
 * @returns The operation, `undefined` when none matches, or the error of `readApiOperations`.
 */
export function operationOf(
  input: IContractRequest,
): IResult<IApiOperation | undefined, IError<"invalid_config" | "not_found">> {
  const pathname = input.path.split("?")[0] ?? input.path;
  const operations = readApiOperations(input.options.coverageDirectory);
  if (!operations.isOk) return operations;
  return ok(
    compileOperationPatterns(operations.value).find(
      (candidate) =>
        candidate.operation.method === input.method.toUpperCase() && candidate.pattern.test(pathname),
    )?.operation,
  );
}
