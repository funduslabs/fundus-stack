import { type IError, type IResult, ok } from "@fundusstack/core";
import { compileOperationPatterns } from "./compileOperationPatterns.ts";
import type { ApiOperation } from "../interfaces/ApiOperation.ts";
import { readApiOperations } from "./readApiOperations.ts";
import type { ContractRequestInput } from "../interfaces/ContractRequestInput.ts";

/**
 * The operation of the service's saved OpenAPI document a request
 * addresses (same method, path matching the template), if any; fails
 * like `readApiOperations`.
 */
export function operationOf(
  input: ContractRequestInput,
): IResult<ApiOperation | undefined, IError<"invalid_config" | "not_found">> {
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
